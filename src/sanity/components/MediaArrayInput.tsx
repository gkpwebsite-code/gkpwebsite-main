"use client";

import { UploadIcon } from "@sanity/icons/Upload";
import { Button, Flex, Stack, Text } from "@sanity/ui";
import { useToast } from "@sanity/ui/toast";
import { useCallback, useRef, useState } from "react";
import {
  ArrayOfObjectsFunctions,
  useClient,
  type ArrayInputFunctionsProps,
  type ArrayOfObjectsInputProps,
  type ObjectItem,
  type ObjectSchemaType,
} from "sanity";
import { ConnectionError, uploadFile } from "../lib/upload";

function itemKey() {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
}

/** Upload caps per field, so “Upload multiple…” can't overfill a limited list. */
const FIELD_LIMITS: Record<string, number> = {
  covers: 4,
  clips: 4,
  heroImages: 8,
  reelImages: 5,
  philosophyPhotos: 2,
  photos: 8,
};

function fieldLimit(path: ArrayOfObjectsInputProps["path"]) {
  const leaf = path[path.length - 1];
  return typeof leaf === "string" ? FIELD_LIMITS[leaf] : undefined;
}

/**
 * Image/file arrays with a working multi-select upload:
 * picks files → uploads to the asset CDN → appends each item to the array. A file that fails is
 * skipped and named at the end, so one bad moment never stops the rest.
 */
export function MediaArrayInput(props: ArrayOfObjectsInputProps) {
  const client = useClient({ apiVersion: "2025-01-01" });
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);
  const busy = progress !== null;

  const memberType = props.schemaType.of[0] as ObjectSchemaType | undefined;
  const isFile = memberType?.name === "file";
  const accept = isFile ? "video/mp4,video/*,.mp4" : "image/*";
  const currentCount = props.value?.length ?? 0;
  const limit = fieldLimit(props.path);
  const full = limit !== undefined && currentCount >= limit;

  const openPicker = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const uploadFiles = useCallback(
    async (files: File[]) => {
      if (!memberType || props.readOnly || files.length === 0) return;

      const room =
        limit === undefined ? files.length : Math.max(0, limit - currentCount);
      const queue = files.slice(0, room);
      if (limit !== undefined && files.length > room) {
        toast.push({
          status: "warning",
          title:
            room === 0
              ? `Already at the max of ${limit}.`
              : `Only ${room} more slot${room === 1 ? "" : "s"} (max ${limit}).`,
        });
      }
      if (queue.length === 0) return;

      let ok = 0;
      const failed: string[] = [];
      let reason = "";
      let offline = 0;
      for (const [index, file] of queue.entries()) {
        setProgress({ current: index + 1, total: queue.length });
        try {
          const asset = await uploadFile(
            client,
            isFile ? "file" : "image",
            file,
          );
          // Built first, then passed: the item type only declares `_key`, but Sanity needs
          // `_type` and the asset reference too.
          const item = {
            _type: memberType.name,
            _key: itemKey(),
            asset: {
              _type: "reference",
              _ref: asset._id,
            },
          };
          props.onItemAppend(item);
          ok += 1;
          offline = 0;
        } catch (error) {
          failed.push(file.name);
          reason = error instanceof Error ? error.message : "";
          offline = error instanceof ConnectionError ? offline + 1 : 0;
          // Two files in a row with no connection: stop, rather than wait through all the rest.
          if (offline === 2) {
            failed.push(...queue.slice(index + 1).map(({ name }) => name));
            break;
          }
        }
      }
      setProgress(null);
      if (ok > 0) {
        toast.push({
          status: "success",
          title: ok === 1 ? "Uploaded 1 file" : `Uploaded ${ok} files`,
        });
      }
      if (failed.length > 0) {
        const names = failed.slice(0, 5).join(", ");
        const more = failed.length > 5 ? ` and ${failed.length - 5} more` : "";
        toast.push({
          status: "error",
          title: `${failed.length} of ${queue.length} not uploaded`,
          description: `${names}${more}. ${reason}`,
          duration: 60000,
          closable: true,
        });
      }
    },
    [client, currentCount, isFile, limit, memberType, props, toast],
  );

  const onPick = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files ?? []);
      event.target.value = "";
      void uploadFiles(files);
    },
    [uploadFiles],
  );

  return (
    <Stack gap={3}>
      {/* Stable file input outside the array chrome so the ref never remounts. */}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple
        onChange={onPick}
        tabIndex={-1}
        aria-hidden
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          width: 1,
          height: 1,
          opacity: 0,
          pointerEvents: "none",
        }}
      />
      {props.renderDefault({
        ...props,
        arrayFunctions: (
          fnProps: ArrayInputFunctionsProps<
            ObjectItem,
            ArrayOfObjectsInputProps["schemaType"]
          >,
        ) => (
          <Flex gap={2} wrap="wrap" align="center">
            <ArrayOfObjectsFunctions {...fnProps} />
            {!props.readOnly && (
              <Button
                icon={UploadIcon}
                mode="ghost"
                text={
                  progress
                    ? `Uploading ${progress.current} of ${progress.total}…`
                    : "Upload multiple…"
                }
                disabled={busy || full}
                onClick={openPicker}
              />
            )}
          </Flex>
        ),
      })}
      {busy && (
        <Text size={1} muted>
          Uploading. Keep this page open until it finishes. If the internet
          drops, it tries again by itself.
        </Text>
      )}
    </Stack>
  );
}
