import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSettings } from "../../hooks/useSettings";
import { Input } from "../ui/Input";
import { SettingContainer } from "../ui/SettingContainer";

export const AsrProviderSettings: React.FC = () => {
  const { t } = useTranslation();
  const { getSetting, updateSetting, isUpdating } = useSettings();

  const providerType = getSetting("asr_provider_type") || "local";
  const baseUrl = getSetting("asr_base_url") || "";
  const apiKey = getSetting("asr_api_key") || "";
  const model = getSetting("asr_model") || "";

  const [showKey, setShowKey] = useState(false);

  return (
    <div className="space-y-4">
      {/* Provider Type Selector */}
      <SettingContainer
        title="语音识别模式"
        description="选择本地模型或云端 ASR API"
      >
        <div className="flex gap-2">
          <button
            onClick={() => updateSetting("asr_provider_type", "local" as any)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              providerType === "local"
                ? "bg-logo-primary text-white"
                : "bg-mid-gray/10 text-text/60 hover:bg-mid-gray/20"
            }`}
          >
            本地模型 (SenseVoice)
          </button>
          <button
            onClick={() =>
              updateSetting("asr_provider_type", "openai_compatible" as any)
            }
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              providerType === "openai_compatible"
                ? "bg-logo-primary text-white"
                : "bg-mid-gray/10 text-text/60 hover:bg-mid-gray/20"
            }`}
          >
            云端 ASR (OpenAI 格式)
          </button>
        </div>
      </SettingContainer>

      {/* ASR API Settings - only visible when openai_compatible is selected */}
      {providerType === "openai_compatible" && (
        <>
          <SettingContainer
            title="API Base URL"
            description="例如 https://api.groq.com/openai/v1 或 https://api.cerebras.ai/v1"
          >
            <Input
              type="text"
              value={baseUrl}
              onChange={(e) =>
                updateSetting("asr_base_url", e.target.value as any)
              }
              placeholder="https://api.groq.com/openai/v1"
              variant="compact"
              disabled={isUpdating("asr_base_url")}
            />
          </SettingContainer>

          <SettingContainer
            title="API Key"
            description="你的 ASR 服务 API 密钥"
          >
            <div className="flex items-center gap-2">
              <Input
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) =>
                  updateSetting("asr_api_key", e.target.value as any)
                }
                placeholder="gsk_..."
                variant="compact"
                disabled={isUpdating("asr_api_key")}
              />
              <button
                onClick={() => setShowKey(!showKey)}
                className="text-sm text-text/60 hover:text-text whitespace-nowrap"
              >
                {showKey ? "隐藏" : "显示"}
              </button>
            </div>
          </SettingContainer>

          <SettingContainer
            title="模型名称"
            description="例如 whisper-large-v3-turbo (Groq) 或 whisper-large-v3 (Cerebras)"
          >
            <Input
              type="text"
              value={model}
              onChange={(e) =>
                updateSetting("asr_model", e.target.value as any)
              }
              placeholder="whisper-large-v3-turbo"
              variant="compact"
              disabled={isUpdating("asr_model")}
            />
          </SettingContainer>
        </>
      )}
    </div>
  );
};
