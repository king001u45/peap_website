"""
Auto-assignment algorithm for PEAP.

Scoring factors (weighted):
  - Availability:       40%
  - Skill match:        35%
  - Current workload:   25%

A technician with no matching skills is excluded entirely.
"""
from accounts.models import User
from repairs.models import RepairOrder
from .models import Assignment


WEIGHT_AVAILABILITY = 0.40
WEIGHT_SKILL = 0.35
WEIGHT_WORKLOAD = 0.25
MAX_WORKLOAD = 10  # max expected active repairs per tech


def get_technician_score(technician, repair):
    """Return a float 0–1 score for a technician on a given repair."""

    # Availability
    availability_score = 1.0 if technician.is_available else 0.0

    # Skill match
    device_type = repair.device_type
    tech_skills = [s.lower() for s in (technician.skills or [])]
    skill_score = 1.0 if device_type in tech_skills else 0.0

    # Workload (fewer active repairs = better score)
    active_repairs = RepairOrder.objects.filter(
        technician=technician,
        status__in=['assigned', 'in_progress', 'on_hold']
    ).count()
    workload_score = max(0.0, 1.0 - (active_repairs / MAX_WORKLOAD))

    total = (
        WEIGHT_AVAILABILITY * availability_score +
        WEIGHT_SKILL * skill_score +
        WEIGHT_WORKLOAD * workload_score
    )
    return total, skill_score


def auto_assign_technician(repair):
    """
    Find the best available technician and assign them.
    Returns the Assignment instance or None if no match found.
    """
    technicians = User.objects.filter(role=User.Role.TECHNICIAN, is_available=True)

    best_tech = None
    best_score = -1

    for tech in technicians:
        score, skill_score = get_technician_score(tech, repair)
        if skill_score == 0:
            continue  # Must have matching skill
        if score > best_score:
            best_score = score
            best_tech = tech

    if not best_tech:
        return None  # Leave as pending

    # Update repair
    repair.technician = best_tech
    repair.status = RepairOrder.Status.ASSIGNED
    repair.save()

    # Record assignment
    assignment = Assignment.objects.create(
        repair=repair,
        technician=best_tech,
        is_auto=True,
        score=best_score
    )

    from core.utils import log_activity, send_notification
    log_activity(best_tech, 'assignment_changed',
                 f'Repair #{repair.id} auto-assigned to {best_tech.username}', repair=repair)
    send_notification(best_tech, 'New Repair Assigned',
                      f'You have been assigned Repair #{repair.id}.', repair=repair)
    send_notification(repair.customer, 'Technician Assigned',
                      f'A technician has been assigned to your repair #{repair.id}.', repair=repair)

    return assignment


def manual_assign_technician(repair, technician, assigned_by):
    """
    Manually assign a technician to a repair (Admin/Manager action).
    """
    old_tech = repair.technician

    repair.technician = technician
    repair.status = RepairOrder.Status.ASSIGNED
    repair.save()

    Assignment.objects.update_or_create(
        repair=repair,
        defaults={
            'technician': technician,
            'assigned_by': assigned_by,
            'is_auto': False,
            'score': None,
        }
    )

    from core.utils import log_activity, send_notification
    log_activity(assigned_by, 'assignment_changed',
                 f'Repair #{repair.id} manually assigned to {technician.username}', repair=repair)
    send_notification(technician, 'New Repair Assigned',
                      f'You have been assigned Repair #{repair.id}.', repair=repair)
    send_notification(repair.customer, 'Technician Assigned',
                      f'A technician has been assigned to your repair #{repair.id}.', repair=repair)
