import { DANGER_BUTTON, OUTLINE_BUTTON } from "@/lib/styles";
import type { SyncStatus } from "@/lib/sync/syncer";
import { useTexts } from "@/lib/texts";
import { currentWorkspace } from "@/lib/workspace";

/** Properties of the report. */
interface SyncReportProps {
  status: SyncStatus;
}

/** Results of the synchronization that the user should see: conflicts, skipped files and deletions that wait for an answer. */
export function SyncReport({ status }: SyncReportProps) {
  const texts = useTexts();
  if (status.state !== "done") {
    return null;
  }
  const { conflicts, skipped, deletions } = status.report;
  const lists: [string, string[]][] = [
    [texts.syncConflicts, conflicts],
    [texts.syncSkipped, skipped],
  ];
  return (
    <>
      {lists.map(
        ([text, paths]) =>
          paths.length > 0 && (
            <div key={text}>
              <p>{text}</p>
              <ul className="mt-1 max-h-32 list-disc overflow-y-auto pl-5 wrap-anywhere">
                {paths.map((path) => (
                  <li key={path}>{path}</li>
                ))}
              </ul>
            </div>
          ),
      )}
      {deletions && (
        <div role="alert" className="flex flex-col gap-2">
          <p>
            {texts.syncDeletions} {deletions.local} / {deletions.remote}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void currentWorkspace().syncer?.reset()}
              className={OUTLINE_BUTTON}
            >
              {texts.syncRestore}
            </button>
            <button
              type="button"
              onClick={() => void currentWorkspace().syncer?.run(true)}
              className={DANGER_BUTTON}
            >
              {texts.syncDelete}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
