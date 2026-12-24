import { nameKeys } from "@/lib/keys";
import { KEY } from "@/lib/styles";

/** Properties of the keys. */
interface KeysProps {
  /** Shortcut with the signs of macOS. */
  children: string;
  className?: string;
}

/** Name of a shortcut on the platform of the user. */
export function Keys({ children, className = KEY }: KeysProps) {
  const name = nameKeys(children);
  return (
    <kbd className={className}>
      {name === children ? (
        name
      ) : (
        <>
          <span className="hidden apple:inline">{children}</span>
          <span className="apple:hidden">{name}</span>
        </>
      )}
    </kbd>
  );
}
