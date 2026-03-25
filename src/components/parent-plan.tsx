import { useState } from "react";
import { MessageCircle, Send, Loader2, Globe } from "lucide-react";
import { answerChildQuestion, translateParentPlan } from "../ai";
import type { ParentPlanData } from "../ai";
import { Button } from "./button";
import { EditableBlock } from "./editable-block";

const uiTranslations = {
  English: {
    title: "Parent-Friendly Plan",
    subtitle:
      "A simplified, actionable guide for parents to support learning at home.",
    prepare: "What to Prepare",
    activities: "What to Do (Activities)",
    outcomes: "Expected Outcomes",
    assess: "How to Assess",
    askEducator: "Ask an Educator",
    askPrompt:
      "Did your child ask a curious question during this activity? Type it here to get an age-appropriate answer.",
    placeholder: "e.g., Why is the sky blue?",
    suggestion: "Educator's Suggestion:",
    translating: "Translating plan...",
  },
  Korean: {
    title: "학부모용 학습 계획",
    subtitle:
      "가정에서 학습을 지원하기 위한 간단하고 실용적인 가이드입니다.",
    prepare: "준비물",
    activities: "활동 내용",
    outcomes: "기대 효과",
    assess: "평가 방법",
    askEducator: "교사에게 질문하기",
    askPrompt:
      "이 활동 중에 아이가 호기심 어린 질문을 했나요? 여기에 입력하여 연령에 맞는 답변을 받아보세요.",
    placeholder: "예: 하늘은 왜 파란색인가요?",
    suggestion: "교사의 제안:",
    translating: "번역 중...",
  },
  Vietnamese: {
    title: "Kế hoạch dành cho Phụ huynh",
    subtitle:
      "Hướng dẫn đơn giản, dễ thực hiện để phụ huynh hỗ trợ bé học tại nhà.",
    prepare: "Cần chuẩn bị gì",
    activities: "Hoạt động (Cần làm gì)",
    outcomes: "Kết quả mong đợi",
    assess: "Cách đánh giá",
    askEducator: "Hỏi Giáo viên",
    askPrompt:
      "Bé có đặt câu hỏi tò mò nào trong hoạt động này không? Hãy nhập vào đây để nhận câu trả lời phù hợp với lứa tuổi.",
    placeholder: "VD: Tại sao bầu trời lại màu xanh?",
    suggestion: "Gợi ý từ giáo viên:",
    translating: "Đang dịch...",
  },
};

type Language = "English" | "Korean" | "Vietnamese";

interface QAState {
  question: string;
  answer: string;
  loading: boolean;
}

interface ParentPlanProps {
  data: ParentPlanData;
  onChange: (data: ParentPlanData) => void;
}

export function ParentPlan({ data, onChange }: ParentPlanProps) {
  const { preparation, activities, expectedOutcomes, assessmentTips } = data;

  const [qaState, setQaState] = useState<Record<number, QAState>>({});
  const [currentLanguage, setCurrentLanguage] = useState<Language>("English");
  const [isTranslating, setIsTranslating] = useState(false);

  const t = uiTranslations[currentLanguage];

  const handleLanguageChange = async (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const lang = e.target.value as Language;
    if (lang === currentLanguage) return;

    setCurrentLanguage(lang);
    setIsTranslating(true);
    try {
      const translated = await translateParentPlan(data, lang);
      onChange(translated);
    } catch (error) {
      console.error("Translation failed", error);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleAskQuestion = async (
    index: number,
    activity: { title: string; instructions: string }
  ) => {
    const state = qaState[index];
    if (!state?.question?.trim()) return;

    setQaState((prev) => ({
      ...prev,
      [index]: { ...prev[index], loading: true, answer: "" },
    }));
    try {
      const answer = await answerChildQuestion(
        activity.title,
        activity.instructions,
        state.question
      );
      setQaState((prev) => ({
        ...prev,
        [index]: { ...prev[index], loading: false, answer },
      }));
    } catch {
      setQaState((prev) => ({
        ...prev,
        [index]: { ...prev[index], loading: false, answer: "Error occurred." },
      }));
    }
  };

  return (
    <div className="space-y-8 relative">
      {isTranslating && (
        <div className="absolute inset-0 z-50 bg-white/50 backdrop-blur-sm flex items-center justify-center rounded-xl">
          <div className="flex flex-col items-center gap-3 bg-white p-6 rounded-xl shadow-lg border border-gray-200">
            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            <p className="text-blue-500 font-medium">{t.translating}</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-left">
          <h2 className="text-2xl font-medium text-gray-900">{t.title}</h2>
          <p className="text-gray-500">{t.subtitle}</p>
        </div>

        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border shadow-sm shrink-0">
          <Globe className="w-4 h-4 text-gray-500" />
          <select
            value={currentLanguage}
            onChange={handleLanguageChange}
            disabled={isTranslating}
            className="bg-transparent text-sm font-medium focus:outline-none cursor-pointer"
          >
            <option value="English">English</option>
            <option value="Korean">한국어</option>
            <option value="Vietnamese">Tiếng Việt</option>
          </select>
        </div>
      </div>

      {/* Content Card */}
      <div className="bg-white p-6 rounded-xl shadow-sm border space-y-8">
        {/* What to Prepare */}
        <div>
          <h3 className="text-lg font-medium mb-4 text-gray-900">
            {t.prepare}
          </h3>
          <div className="space-y-4">
            {preparation.map((item, index) => (
              <EditableBlock
                key={index}
                label={`Item ${index + 1}`}
                initialValue={item}
                onSave={(val) => {
                  const updated = [...preparation];
                  updated[index] = val;
                  onChange({ ...data, preparation: updated });
                }}
                multiline={false}
              />
            ))}
          </div>
        </div>

        {/* Activities */}
        <div className="pt-6 border-t">
          <h3 className="text-lg font-medium mb-4 text-gray-900">
            {t.activities}
          </h3>
          <div className="space-y-6">
            {activities.map((activity, index) => (
              <div
                key={index}
                className="space-y-4 pb-4 border-b last:border-0 last:pb-0"
              >
                <EditableBlock
                  label={`Activity ${index + 1} Title`}
                  initialValue={activity.title}
                  onSave={(val) => {
                    const updated = [...activities];
                    updated[index] = { ...activity, title: val };
                    onChange({ ...data, activities: updated });
                  }}
                  multiline={false}
                />
                <EditableBlock
                  label="Instructions"
                  initialValue={activity.instructions}
                  onSave={(val) => {
                    const updated = [...activities];
                    updated[index] = { ...activity, instructions: val };
                    onChange({ ...data, activities: updated });
                  }}
                />

                {/* Q&A Section */}
                <div className="mt-4 p-4 bg-gray-50 rounded-lg border">
                  <div className="flex items-center gap-2 mb-2 text-blue-600">
                    <MessageCircle className="w-4 h-4" />
                    <h4 className="font-medium text-sm">{t.askEducator}</h4>
                  </div>
                  <p className="text-xs text-gray-500 mb-3">{t.askPrompt}</p>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder={t.placeholder}
                      className="flex-1 text-sm p-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                      value={qaState[index]?.question || ""}
                      onChange={(e) =>
                        setQaState((prev) => ({
                          ...prev,
                          [index]: {
                            ...prev[index],
                            question: e.target.value,
                            answer: prev[index]?.answer || "",
                            loading: prev[index]?.loading || false,
                          },
                        }))
                      }
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleAskQuestion(index, activity)
                      }
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleAskQuestion(index, activity)}
                      disabled={
                        qaState[index]?.loading ||
                        !qaState[index]?.question?.trim()
                      }
                    >
                      {qaState[index]?.loading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </Button>
                  </div>

                  {qaState[index]?.answer && (
                    <div className="mt-3 p-3 bg-white rounded-md border text-sm">
                      <p className="font-medium text-blue-600 mb-1">
                        {t.suggestion}
                      </p>
                      <p className="whitespace-pre-wrap text-gray-700">
                        {qaState[index].answer}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Expected Outcomes */}
        <div className="pt-6 border-t">
          <h3 className="text-lg font-medium mb-4 text-gray-900">
            {t.outcomes}
          </h3>
          <div className="space-y-4">
            {expectedOutcomes.map((outcome, index) => (
              <EditableBlock
                key={index}
                label={`Outcome ${index + 1}`}
                initialValue={outcome}
                onSave={(val) => {
                  const updated = [...expectedOutcomes];
                  updated[index] = val;
                  onChange({ ...data, expectedOutcomes: updated });
                }}
                multiline={false}
              />
            ))}
          </div>
        </div>

        {/* How to Assess */}
        <div className="pt-6 border-t">
          <h3 className="text-lg font-medium mb-4 text-gray-900">
            {t.assess}
          </h3>
          <div className="space-y-4">
            {assessmentTips.map((tip, index) => (
              <EditableBlock
                key={index}
                label={`Tip ${index + 1}`}
                initialValue={tip}
                onSave={(val) => {
                  const updated = [...assessmentTips];
                  updated[index] = val;
                  onChange({ ...data, assessmentTips: updated });
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
