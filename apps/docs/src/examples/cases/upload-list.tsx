import { useEffect, useState } from "react";
import { ArrowPathIcon, XMarkIcon } from "@heroicons/react/16/solid";
import {
  DropZone,
  FileTrigger,
  UploadList,
  UploadListCancel,
  UploadListItem,
  UploadListName,
  UploadListProgress,
  UploadListRemove,
  UploadListRetry,
  UploadListState,
  type UploadStatus,
} from "@comp0/react";

type Upload = {
  id: string;
  name: string;
  status: UploadStatus;
  progress: number;
  /** The timer below stands in for a server and only sends these. */
  sending?: boolean;
};

const starting: Upload[] = [
  { id: "video", name: "harbour-tour.mp4", status: "uploading", progress: 0.64 },
  { id: "photos", name: "cabin-photos.zip", status: "error", progress: 0.3 },
  { id: "tickets", name: "ferry-tickets.pdf", status: "complete", progress: 1 },
];

const labels: Record<UploadStatus, string> = {
  queued: "Waiting",
  uploading: "Uploading",
  complete: "Uploaded",
  error: "The connection was lost",
};

let nextId = 0;

export function Example() {
  const [files, setFiles] = useState(starting);
  const sending = files.some((file) => file.sending);

  useEffect(() => {
    if (!sending) return;
    const timer = setInterval(() => {
      setFiles((all) =>
        all.map((file) => {
          if (!file.sending) return file;
          const progress = Math.min(file.progress + 0.1, 1);
          if (progress < 1) return { ...file, progress };
          return { ...file, progress, status: "complete", sending: false };
        }),
      );
    }, 300);
    return () => clearInterval(timer);
  }, [sending]);

  const add = (added: File[]) => {
    const uploads = added.map((file): Upload => {
      nextId += 1;
      const id = `upload-${nextId}`;
      return { id, name: file.name, status: "uploading", progress: 0, sending: true };
    });
    setFiles((all) => [...all, ...uploads]);
  };
  const drop = (id: string) => setFiles((all) => all.filter((file) => file.id !== id));
  const retry = (id: string) =>
    setFiles((all) =>
      all.map((file) =>
        file.id === id ? { ...file, status: "uploading", progress: 0, sending: true } : file,
      ),
    );

  return (
    <div className="grid w-full max-w-md gap-3 text-base text-zinc-900 sm:text-sm dark:text-zinc-100">
      <DropZone
        onDrop={add}
        className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-xl border border-dashed border-zinc-950/25 px-4 py-6 data-accept:border-teal-600 data-accept:bg-teal-50 dark:border-white/25 dark:data-accept:border-teal-400 dark:data-accept:bg-teal-950"
      >
        <span className="text-zinc-600 dark:text-zinc-400">Drop files here or</span>
        <FileTrigger
          multiple
          onChange={(event) => {
            add([...(event.currentTarget.files ?? [])]);
            event.currentTarget.value = "";
          }}
          className="cursor-pointer rounded-lg border border-zinc-950/15 bg-white px-3 py-2 font-medium shadow-xs hover:bg-zinc-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-zinc-500 dark:border-white/15 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:has-focus-visible:outline-zinc-300"
        >
          Choose files
        </FileTrigger>
      </DropZone>
      <UploadList
        aria-label="Uploads"
        onCancel={drop}
        onRemove={drop}
        onRetry={retry}
        className="grid gap-2 rounded-xl outline-offset-4 outline-zinc-500 focus-visible:outline-2 dark:outline-zinc-300"
      >
        {files.map((file) => (
          <UploadListItem
            key={file.id}
            value={file.id}
            status={file.status}
            progress={file.progress}
            className="grid grid-cols-[1fr_auto] items-center gap-x-3 rounded-xl border border-zinc-950/10 bg-white py-2 pr-2 pl-4 dark:border-white/10 dark:bg-zinc-900"
          >
            <div className="grid min-w-0 gap-1 py-1">
              <UploadListName className="font-medium wrap-anywhere">{file.name}</UploadListName>
              <UploadListState className="text-sm text-zinc-600 data-[status=error]:text-red-700 dark:text-zinc-400 dark:data-[status=error]:text-red-400">
                {labels[file.status]}
              </UploadListState>
              <UploadListProgress className="mt-1 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                <div className="h-full origin-left scale-x-(--comp0-progress-value) bg-teal-600 transition-transform motion-reduce:transition-none rtl:origin-right dark:bg-teal-400" />
              </UploadListProgress>
            </div>
            <div className="flex gap-1">
              <UploadListRetry
                aria-label="Retry"
                className="grid size-10 place-items-center rounded-lg text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <ArrowPathIcon className="size-4" />
              </UploadListRetry>
              <UploadListCancel
                aria-label="Cancel"
                className="grid size-10 place-items-center rounded-lg text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <XMarkIcon className="size-4" />
              </UploadListCancel>
              <UploadListRemove
                aria-label="Remove"
                className="grid size-10 place-items-center rounded-lg text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <XMarkIcon className="size-4" />
              </UploadListRemove>
            </div>
          </UploadListItem>
        ))}
      </UploadList>
    </div>
  );
}
