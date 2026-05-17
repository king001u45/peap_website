from django.conf import settings

import logging
import requests
from rest_framework import permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from core.models import ExchangeRate
from core.currency import PRIMARY, SECONDARY, FALLBACK_RATE_UGX_PER_USD
from repairs.models import RepairOrder


class AIGeminiChatView(APIView):
    """Public or authenticated endpoint for user AI chat with optional repair context."""

    permission_classes = [AllowAny]

    def post(self, request):
        api_key = getattr(settings, "GOOGLE_GEMINI_API_KEY", "")
        model = getattr(settings, "GOOGLE_GEMINI_MODEL", "gemini-2.5-flash")
        endpoint_base = getattr(
            settings,
            "GOOGLE_GEMINI_ENDPOINT",
            "https://generativelanguage.googleapis.com/v1beta/models",
        )

        if not api_key:
            return Response(
                {"detail": "Google Gemini API key is not configured on the server."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        messages = request.data.get("messages", [])
        if not isinstance(messages, list):
            return Response(
                {"detail": "messages must be an array of chat entries."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        repair_id = request.data.get("repair_id")
        note_text = request.data.get("note", "")
        private_context = self._build_private_context(request.user, repair_id)

        payload_messages = self._build_gemini_messages(
            messages, private_context, note_text
        )

        # Convert structured messages to a single text prompt for the
        # Generative Language `generateContent` endpoint which expects
        # a text payload in `contents.parts[].text`.
        prompt_lines = []
        for msg in payload_messages:
            author = msg.get("author", "user")
            # `content` is a list of blocks with type/text
            for block in msg.get("content", []):
                text = block.get("text") or block.get("parts") or str(block)
                # If block contains parts, join their text
                if isinstance(text, list):
                    parts_text = []
                    for p in text:
                        if isinstance(p, dict):
                            parts_text.append(p.get("text", ""))
                        else:
                            parts_text.append(str(p))
                    text = "\n".join(parts_text)
                prompt_lines.append(f"{author}: {text}")

        full_prompt = "\n".join(prompt_lines)

        url = f"{endpoint_base}/{model}:generateContent"

        try:
            # Support both API key (query param) and Bearer token (Authorization header).
            # Google public API keys commonly start with 'AIza'. If the key looks like
            # a short alphanumeric key, send it as `key` param. Otherwise assume it's
            # an OAuth-style bearer token and send it in the Authorization header.
            headers = None
            params = None
            if api_key.startswith("AIza") or api_key.isalnum():
                params = {"key": api_key}
            else:
                headers = {"Authorization": f"Bearer {api_key}"}

            # Build request body compatible with the Generative Language API
            # Note: parameters are nested under generationConfig
            body = {
                "contents": [{"parts": [{"text": full_prompt}]}],
                "generationConfig": {
                    "temperature": 0.2,
                    "maxOutputTokens": 512,
                },
            }

            response = requests.post(
                url,
                params=params,
                headers=headers,
                json=body,
                timeout=30,
            )

            # Do not call raise_for_status() because it may include the full
            # request URL (and any API key) in the raised exception message.
            # Instead, handle non-2xx responses explicitly and log a sanitized
            # version for debugging.
            if not (200 <= response.status_code < 300):
                logger = logging.getLogger(__name__)
                try:
                    body = response.text
                except Exception:
                    body = "<unreadable response>"

                # Avoid logging the API key if it was used as a query param.
                sanitized_url = response.url
                if api_key and sanitized_url and api_key in sanitized_url:
                    sanitized_url = sanitized_url.replace(api_key, "[REDACTED]")

                logger.error(
                    "Google Gemini returned status %s for %s: %s",
                    response.status_code,
                    sanitized_url,
                    (body[:500] + "...") if len(body) > 500 else body,
                )

                return Response(
                    {
                        "detail": f"Google Gemini returned {response.status_code} {response.reason}."
                        " Check model, endpoint, and API access.",
                    },
                    status=status.HTTP_502_BAD_GATEWAY,
                )

            data = response.json()
            reply = self._extract_reply(data)
        except requests.RequestException:
            logger = logging.getLogger(__name__)
            logger.exception("Google Gemini request failed")
            return Response(
                {"detail": "Failed to contact Google Gemini."},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        except ValueError as exc:
            message = str(exc)
            status_code = status.HTTP_400_BAD_REQUEST
            if "access" in message.lower():
                status_code = status.HTTP_403_FORBIDDEN
            return Response({"detail": message}, status=status_code)

        return Response(
            {
                "reply": reply,
                "uses_private_context": bool(private_context),
            }
        )

    def _build_private_context(self, user, repair_id):
        if not getattr(user, "is_authenticated", False):
            return ""

        context_lines = [
            "Use the following current repair information to answer the customer accurately. This data is private to the user and should only be used for context."
        ]

        if repair_id is not None:
            try:
                repair = RepairOrder.objects.get(pk=repair_id)
            except RepairOrder.DoesNotExist:
                return ""

            if getattr(user, "is_customer", False) and repair.customer != user:
                raise ValueError("You do not have access to this repair.")
            if getattr(user, "is_technician", False) and repair.technician != user:
                raise ValueError("You do not have access to this repair.")

            context_lines.extend(self._format_repair_context(repair))
            return "\n".join(context_lines)

        if getattr(user, "is_customer", False):
            repairs = RepairOrder.objects.filter(customer=user).order_by("-updated_at")[
                :3
            ]
        elif getattr(user, "is_technician", False):
            repairs = RepairOrder.objects.filter(technician=user).order_by(
                "-updated_at"
            )[:3]
        else:
            repairs = RepairOrder.objects.none()

        for repair in repairs:
            context_lines.extend(
                self._format_repair_context(repair, include_title=True)
            )

        if len(repairs) == 0:
            return ""

        return "\n".join(context_lines)

    def _format_repair_context(self, repair, include_title=False):
        lines = []
        if include_title:
            lines.append(f"Repair #{repair.id} ({repair.status})")
        if repair.device_type:
            lines.append(
                f"Device: {repair.device_type} {repair.device_brand} {repair.device_model}"
            )
        if repair.issue_description:
            lines.append(f"Issue description: {repair.issue_description}")
        if repair.estimated_cost is not None:
            lines.append(f"Estimated cost: {repair.estimated_cost}")
        if repair.final_cost is not None:
            lines.append(f"Final cost: {repair.final_cost}")
        if repair.notes:
            lines.append(f"Notes: {repair.notes}")
        if repair.status_history.exists():
            latest_note = repair.status_history.order_by("-created_at").first().note
            if latest_note:
                lines.append(f"Latest status note: {latest_note}")
        lines.append("")
        return lines

    def _build_gemini_messages(self, messages, private_context, note_text):
        gemini_messages = [
            {
                "author": "system",
                "content": [
                    {
                        "type": "text",
                        "text": "You are an intelligent assistant that helps customers with Peap Technologies repair questions.",
                    }
                ],
            }
        ]

        if private_context:
            gemini_messages.append(
                {
                    "author": "system",
                    "content": [{"type": "text", "text": private_context}],
                }
            )

        if note_text:
            gemini_messages.append(
                {
                    "author": "system",
                    "content": [
                        {
                            "type": "text",
                            "text": f"Customer note: {note_text}",
                        }
                    ],
                }
            )

        for message in messages:
            author = message.get("role", "user")
            if author not in {"user", "assistant", "system"}:
                author = "user"
            gemini_messages.append(
                {
                    "author": author,
                    "content": [
                        {"type": "text", "text": str(message.get("content", ""))}
                    ],
                }
            )

        return gemini_messages

    def _extract_reply(self, data):
        # Handle Generative Language API response format
        # Response: { candidates: [ { content: { parts: [{ text: "..." }], role: "model" } } ] }

        candidates = data.get("candidates") or []
        if not candidates:
            raise ValueError("Google Gemini returned no candidate response.")

        first_candidate = candidates[0]
        content = first_candidate.get("content")

        if not content:
            raise ValueError("Google Gemini response candidate has no content.")

        # Handle content as a dict (Generative Language API format)
        if isinstance(content, dict):
            parts = content.get("parts") or []
            if isinstance(parts, list) and parts:
                # Extract text from all parts and join
                texts = []
                for part in parts:
                    if isinstance(part, dict) and "text" in part:
                        texts.append(part["text"])
                if texts:
                    return "\n".join(texts).strip()

            # Fallback: direct text field
            text = content.get("text")
            if text:
                return text.strip()

        # Handle content as a list (older API format)
        elif isinstance(content, list) and content:
            first_content = content[0]
            if isinstance(first_content, dict):
                text = first_content.get("text")
                if text:
                    return text.strip()

        raise ValueError("Google Gemini response has unexpected structure.")


class CurrencyRateView(APIView):
    """
    Public endpoint — returns the current exchange rate and currency config.
    Frontend fetches this on app load to format all prices correctly.
    """

    permission_classes = [AllowAny]

    def get(self, request):
        rate = ExchangeRate.get_current_rate()

        return Response(
            {
                "primary": PRIMARY,
                "secondary": SECONDARY,
                "rate_ugx_per_usd": rate,
                "display_format": "both",  # 'both' | 'primary' | 'secondary'
            }
        )
