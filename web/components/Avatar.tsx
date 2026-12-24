import { Icon } from "@/components/Icon";
import { initials } from "@/lib/initials";

/** Circle with the initials of the user, or an empty one without a user. */
export function Avatar({ name }: { name: string | null }) {
  if (name === null) {
    return (
      <span
        aria-hidden
        className="ui-avatar border border-field bg-transparent text-muted"
      >
        <Icon name="user" />
      </span>
    );
  }
  return (
    <span aria-hidden className="ui-avatar ui-avatar-own">
      {initials(name)}
    </span>
  );
}
