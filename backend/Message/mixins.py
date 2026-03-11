from Message.serializers import ParticipantActionSerializer
from rest_framework.exceptions import ValidationError


class ParticipantActionMixin:
    """
    Provides reusable add/remove participant actions with partial success.
    """

    participant_serializer_class = ParticipantActionSerializer

    def _format_users(self, users):
        """Return list of dicts with user details."""
        return [{"id": u.id, "username": u.username, "full_name": f"{u.first_name} {u.last_name}"} for u in users]

    def _split_existing(self, conversation, users):
        """
        Splits a list of user instances into two lists:
        - existing in conversation
        - not yet in conversation
        """
        existing_qs = conversation.participants.filter(id__in=[u.id for u in users])
        existing_ids = set(existing_qs.values_list("id", flat=True))
        existing_users = [u for u in users if u.id in existing_ids]
        new_or_nonexistent_users = [u for u in users if u.id not in existing_ids]
        return existing_users, new_or_nonexistent_users

    def _perform_participant_action(self, request, conversation, action_type="add"):
        serializer = self.participant_serializer_class(data=request.data)
        serializer.is_valid(raise_exception=True)
        users = serializer.validated_data["user_ids"]

        if action_type == "add":
            already_participants, new_users = self._split_existing(conversation, users)

            if new_users:
                conversation.participants.add(*new_users)

            return {
                "added": self._format_users(new_users),
                "already_participants": self._format_users(already_participants)
            }

        elif action_type == "remove":
            existing_users, not_participants = self._split_existing(conversation, users)

            if existing_users:
                conversation.participants.remove(*existing_users)

            return {
                "removed": self._format_users(existing_users),
                "not_participants": self._format_users(not_participants)
            }