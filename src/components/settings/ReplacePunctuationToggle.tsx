import React from "react";
import { useTranslation } from "react-i18next";
import { useSettings } from "../../hooks/useSettings";
import { SettingContainer } from "../ui/SettingContainer";

interface Props {
  descriptionMode?: "inline" | "tooltip";
  grouped?: boolean;
}

export const ReplacePunctuationToggle: React.FC<Props> = React.memo(
  ({ descriptionMode = "tooltip", grouped = false }) => {
    const { t } = useTranslation();
    const { getSetting, updateSetting, isUpdating } = useSettings();
    const enabled = getSetting("replace_punctuation_with_space") || false;

    return (
      <SettingContainer
        title="空格代替标点"
        description="转录结果中的所有标点符号替换为空格"
        descriptionMode={descriptionMode}
        grouped={grouped}
      >
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) =>
              updateSetting(
                "replace_punctuation_with_space",
                e.target.checked as any,
              )
            }
            disabled={isUpdating("replace_punctuation_with_space")}
            className="sr-only peer"
          />
          <div className="w-9 h-5 bg-mid-gray/40 rounded-full peer peer-checked:bg-logo-primary transition-colors after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full" />
        </label>
      </SettingContainer>
    );
  },
);
