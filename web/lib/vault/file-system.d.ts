/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/showDirectoryPicker
 * @see https://developer.mozilla.org/en-US/docs/Web/API/FileSystemHandle/requestPermission
 * @see https://developer.mozilla.org/en-US/docs/Web/API/FileSystemFileHandle/move
 * @see https://developer.mozilla.org/en-US/docs/Web/API/FileSystemObserver
 */

/** Access to a file or a folder. */
interface FileSystemPermission {
  mode: "read" | "readwrite";
}

interface FileSystemHandle {
  queryPermission?(access: FileSystemPermission): Promise<PermissionState>;
  requestPermission?(access: FileSystemPermission): Promise<PermissionState>;
}

interface FileSystemFileHandle {
  move?(folder: FileSystemDirectoryHandle, name: string): Promise<void>;
}

interface Window {
  showDirectoryPicker?(
    options: FileSystemPermission & { id?: string },
  ): Promise<FileSystemDirectoryHandle>;
  FileSystemObserver?: new (onChange: () => void) => {
    observe(
      handle: FileSystemHandle,
      options: { recursive: boolean },
    ): Promise<void>;
    disconnect(): void;
  };
}
