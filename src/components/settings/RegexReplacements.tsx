import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { commands, type RegexReplacement } from "@/bindings";
import { useSettings } from "../../hooks/useSettings";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { SettingContainer } from "../ui/SettingContainer";

export const RegexReplacements: React.FC = () => {
  const { t } = useTranslation();
  const { getSetting } = useSettings();
  const [rules, setRules] = useState<RegexReplacement[]>([]);
  const [newPattern, setNewPattern] = useState("");
  const [newReplacement, setNewReplacement] = useState("");
  const [loading, setLoading] = useState(true);

  // Load rules on mount
  useEffect(() => {
    loadRules();
  }, []);

  const loadRules = async () => {
    try {
      const result = await commands.getRegexReplacements();
      if (result.status === "ok") {
        setRules(result.data);
      }
    } catch (e) {
      console.error("Failed to load regex rules:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddRule = async () => {
    const pattern = newPattern.trim();
    if (!pattern) return;

    try {
      // Validate regex first
      new RegExp(pattern);
    } catch (e) {
      toast.error(`无效的正则表达式: ${(e as Error).message}`);
      return;
    }

    try {
      const result = await commands.addRegexReplacement(
        pattern,
        newReplacement,
      );
      if (result.status === "ok") {
        setNewPattern("");
        setNewReplacement("");
        await loadRules();
        toast.success("正则规则已添加");
      } else {
        toast.error(result.error || "添加失败");
      }
    } catch (e) {
      toast.error(`添加失败: ${e}`);
    }
  };

  const handleToggleRule = async (index: number, rule: RegexReplacement) => {
    try {
      const result = await commands.updateRegexReplacement(
        index,
        rule.pattern,
        rule.replacement,
        !rule.enabled,
      );
      if (result.status === "ok") {
        await loadRules();
      }
    } catch (e) {
      toast.error(`更新失败: ${e}`);
    }
  };

  const handleDeleteRule = async (index: number) => {
    try {
      const result = await commands.deleteRegexReplacement(index);
      if (result.status === "ok") {
        await loadRules();
        toast.success("规则已删除");
      }
    } catch (e) {
      toast.error(`删除失败: ${e}`);
    }
  };

  if (loading) return null;

  return (
    <SettingContainer
      title="正则替换"
      description="按顺序对转录结果应用正则表达式替换规则"
      grouped
    >
      <div className="space-y-3">
        {/* Add new rule */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Input
              type="text"
              value={newPattern}
              onChange={(e) => setNewPattern(e.target.value)}
              placeholder="正则表达式 (如 \\buh\\b)"
              variant="compact"
              className="flex-1"
            />
            <span className="text-text/40 text-sm">→</span>
            <Input
              type="text"
              value={newReplacement}
              onChange={(e) => setNewReplacement(e.target.value)}
              placeholder="替换为 (留空则删除)"
              variant="compact"
              className="flex-1"
            />
          </div>
          <Button
            onClick={handleAddRule}
            disabled={!newPattern.trim()}
            variant="primary"
            size="sm"
            className="self-end"
          >
            添加规则
          </Button>
        </div>

        {/* Existing rules */}
        {rules.length > 0 && (
          <div className="space-y-2">
            {rules.map((rule, index) => (
              <div
                key={index}
                className={`flex items-center gap-2 p-2 rounded-lg border ${
                  rule.enabled
                    ? "border-mid-gray/20 bg-mid-gray/5"
                    : "border-mid-gray/10 bg-transparent opacity-50"
                }`}
              >
                {/* Toggle */}
                <button
                  onClick={() => handleToggleRule(index, rule)}
                  className="flex-shrink-0"
                >
                  <div
                    className={`w-7 h-4 rounded-full transition-colors relative ${
                      rule.enabled ? "bg-logo-primary" : "bg-mid-gray/40"
                    }`}
                  >
                    <div
                      className={`absolute top-[2px] h-3 w-3 bg-white rounded-full transition-all ${
                        rule.enabled ? "left-[14px]" : "left-[2px]"
                      }`}
                    />
                  </div>
                </button>

                {/* Pattern & replacement */}
                <div className="flex-1 min-w-0 text-sm">
                  <code className="text-logo-primary/80">{rule.pattern}</code>
                  <span className="text-text/40 mx-1">→</span>
                  <code className="text-text/60">
                    {rule.replacement || "(删除)"}
                  </code>
                </div>

                {/* Delete */}
                <button
                  onClick={() => handleDeleteRule(index)}
                  className="flex-shrink-0 text-text/40 hover:text-red-500 transition-colors"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}

        {rules.length === 0 && (
          <p className="text-sm text-text/40 text-center py-2">
            暂无规则，添加一条试试
          </p>
        )}
      </div>
    </SettingContainer>
  );
};
