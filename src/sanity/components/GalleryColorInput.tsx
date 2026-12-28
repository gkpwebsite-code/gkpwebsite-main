"use client";

import { Button, Card, Flex, Stack, Text } from "@sanity/ui";
import type { CSSProperties } from "react";
import { set, unset, useFormValue, type StringInputProps } from "sanity";
import { cleanHex, GALLERY_COLORS, inkOn } from "@/lib/gallery-color";

const WHITE = "#FFFFFF";

function swatch(hex: string, chosen: boolean): CSSProperties {
  return {
    width: 44,
    height: 44,
    borderRadius: "50%",
    background: hex,
    border: "1px solid rgb(128 128 128 / 0.45)",
    outline: chosen ? "2px solid currentColor" : "none",
    outlineOffset: 3,
    cursor: "pointer",
    padding: 0,
  };
}

/** Swatches, a free colour picker and a small preview for a couple's gallery background. */
export function GalleryColorInput(props: StringInputProps) {
  const { value, onChange, readOnly, elementProps } = props;
  const title = useFormValue(["title"]);
  const current = cleanHex(value) ?? WHITE;
  const own =
    current !== WHITE && !GALLERY_COLORS.some(({ hex }) => hex === current);

  const pick = (hex: string) => {
    const next = cleanHex(hex);
    onChange(!next || next === WHITE ? unset() : set(next));
  };

  return (
    <Stack gap={4}>
      <Flex wrap="wrap" gap={4}>
        {[{ name: "White", hex: WHITE }, ...GALLERY_COLORS].map(
          ({ name, hex }) => (
            <Stack key={hex} gap={2} style={{ width: 76 }}>
              <Flex justify="center">
                <button
                  type="button"
                  disabled={readOnly}
                  aria-label={name}
                  aria-pressed={current === hex}
                  onClick={() => pick(hex)}
                  style={swatch(hex, current === hex)}
                />
              </Flex>
              <Text size={1} align="center" muted={current !== hex}>
                {name}
              </Text>
            </Stack>
          ),
        )}
      </Flex>

      <Flex align="center" gap={3} wrap="wrap">
        <input
          {...elementProps}
          type="color"
          disabled={readOnly}
          aria-label="Pick your own colour"
          value={current.toLowerCase()}
          onChange={(event) => pick(event.currentTarget.value)}
          style={{ width: 44, height: 32, padding: 0, cursor: "pointer" }}
        />
        <Text size={1}>
          {own ? `Your own colour: ${current}` : "Or pick your own colour"}
        </Text>
        <Button
          mode="ghost"
          text="Back to white"
          disabled={readOnly || !value}
          onClick={() => onChange(unset())}
        />
      </Flex>

      <Card border radius={2} overflow="hidden">
        <div
          style={{
            background: current,
            color: inkOn(current),
            padding: "36px 16px",
            textAlign: "center",
            fontFamily: "Georgia, serif",
            fontSize: 28,
          }}
        >
          {typeof title === "string" && title ? title : "Couple names"}
        </div>
      </Card>
    </Stack>
  );
}
