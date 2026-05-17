"""Build absolute URLs for uploaded files behind Nginx."""


def build_media_url(file_field, request=None):
    if not file_field:
        return None
    url = file_field.url
    if request and url.startswith('/'):
        return request.build_absolute_uri(url)
    return url
