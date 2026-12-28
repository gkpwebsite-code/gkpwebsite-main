"use client";

import { TrashIcon } from "@sanity/icons/Trash";
import { Button, Flex, Stack, Text } from "@sanity/ui";
import { unset, type ObjectInputProps } from "sanity";

/** The song's file, name and artist, with one button that clears all three. */
export function GallerySongInput(props: ObjectInputProps) {
  const { value, readOnly, onChange, renderDefault } = props;
  const filled = Boolean(value?.file || value?.title || value?.artist);

  return (
    <Stack gap={4}>
      {renderDefault(props)}
      {filled && (
        <Flex align="center" gap={3} wrap="wrap">
          <Button
            icon={TrashIcon}
            mode="ghost"
            tone="critical"
            text="Remove song"
            disabled={readOnly}
            onClick={() => onChange(unset())}
          />
          <Text size={1} muted>
            Clears the file, song name and artist. Press Publish to take it off
            the site.
          </Text>
        </Flex>
      )}
    </Stack>
  );
}
