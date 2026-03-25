# Product Requirements Document (PRD): Multilingual Parent-Friendly Plan Page

## 1. Objective
Create a standalone, interactive "Parent-Friendly Plan" page that allows users to view, edit, and translate early childhood education lesson plans into multiple languages (English, Korean, Vietnamese). The page must also include an AI-powered "Ask an Educator" chat box for each activity.

## 2. Scope
- **Language Switcher**: A dropdown to toggle the entire page's language between English, Korean, and Vietnamese.
- **Content Translation**: When the language is switched, the static UI text changes instantly, and the dynamic plan content (preparation, activities, outcomes, assessment) is translated via an AI service.
- **Editable Blocks**: Users can edit the translated or original content inline.
- **Ask an Educator**: A chat interface attached to each activity where parents can ask questions and receive AI-generated, age-appropriate responses in the selected language.

## 3. User Interface (UI) & User Experience (UX)
- **Header**: Displays the page title, subtitle, and a language selector dropdown with a globe icon.
- **Loading State**: A semi-transparent overlay with a spinner and localized "Translating..." text appears during AI translation.
- **Sections**:
  - What to Prepare
  - What to Do (Activities)
  - Expected Outcomes
  - How to Assess
- **Q&A Box**: Embedded within each activity block. Includes an input field, a send button, and a display area for the educator's suggestion.

## 4. Technical Specifications

### 4.1 Dependencies
- `react`, `lucide-react` (for icons)
- Tailwind CSS (for styling)
- `@google/genai` (for AI translation and Q&A)

### 4.2 Data Structure
```typescript
interface ParentPlanData {
  preparation: string[];
  activities: { title: string; instructions: string }[];
  expectedOutcomes: string[];
  assessmentTips: string[];
}
```

### 4.3 Standalone Source Code

#### `ai.ts` (AI Service)
```typescript
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const SYSTEM_INSTRUCTION = "You are an expert early childhood educator and translator.";

function parseJSON(text: string | undefined, defaultStructure: any) {
  if (!text) return defaultStructure;
  try {
    const cleanText = text.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim();
    return { ...defaultStructure, ...JSON.parse(cleanText) };
  } catch (e) {
    return defaultStructure;
  }
}

export async function translateParentPlan(data: any, targetLanguage: string) {
  const prompt = `Translate the following parent-friendly lesson plan into ${targetLanguage}.
  Maintain the exact same JSON structure.
  Plan to translate: ${JSON.stringify(data, null, 2)}`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          preparation: { type: Type.ARRAY, items: { type: Type.STRING } },
          activities: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                instructions: { type: Type.STRING }
              },
              required: ["title", "instructions"]
            }
          },
          expectedOutcomes: { type: Type.ARRAY, items: { type: Type.STRING } },
          assessmentTips: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["preparation", "activities", "expectedOutcomes", "assessmentTips"]
      }
    }
  });

  return parseJSON(response.text, data);
}

export async function answerChildQuestion(activityTitle: string, activityInstructions: string, question: string) {
  const prompt = `A parent is doing this activity: ${activityTitle} - ${activityInstructions}.
  The child asks: "${question}". Provide an age-appropriate answer in the exact same language as the question.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: { systemInstruction: SYSTEM_INSTRUCTION }
  });

  return response.text;
}
```

#### `Step9ParentPlan.tsx` (Main Component)
```tsx
import React, { useState } from 'react';
import { MessageCircle, Send, Loader2, Globe } from 'lucide-react';
import { answerChildQuestion, translateParentPlan } from './ai';

// Note: Assume EditableBlock and Button are standard UI components.
import { Button } from './Button';
import { EditableBlock } from './EditableBlock';

const uiTranslations = {
  English: {
    title: "Parent-Friendly Plan",
    subtitle: "A simplified, actionable guide for parents to support learning at home.",
    prepare: "What to Prepare",
    activities: "What to Do (Activities)",
    outcomes: "Expected Outcomes",
    assess: "How to Assess",
    askEducator: "Ask an Educator",
    askPrompt: "Did your child ask a curious question during this activity? Type it here to get an age-appropriate answer.",
    placeholder: "e.g., Why is the sky blue?",
    suggestion: "Educator's Suggestion:",
    translating: "Translating plan..."
  },
  Korean: {
    title: "학부모용 학습 계획",
    subtitle: "가정에서 학습을 지원하기 위한 간단하고 실용적인 가이드입니다.",
    prepare: "준비물",
    activities: "활동 내용",
    outcomes: "기대 효과",
    assess: "평가 방법",
    askEducator: "교사에게 질문하기",
    askPrompt: "이 활동 중에 아이가 호기심 어린 질문을 했나요? 여기에 입력하여 연령에 맞는 답변을 받아보세요.",
    placeholder: "예: 하늘은 왜 파란색인가요?",
    suggestion: "교사의 제안:",
    translating: "번역 중..."
  },
  Vietnamese: {
    title: "Kế hoạch dành cho Phụ huynh",
    subtitle: "Hướng dẫn đơn giản, dễ thực hiện để phụ huynh hỗ trợ bé học tại nhà.",
    prepare: "Cần chuẩn bị gì",
    activities: "Hoạt động (Cần làm gì)",
    outcomes: "Kết quả mong đợi",
    assess: "Cách đánh giá",
    askEducator: "Hỏi Giáo viên",
    askPrompt: "Bé có đặt câu hỏi tò mò nào trong hoạt động này không? Hãy nhập vào đây để nhận câu trả lời phù hợp với lứa tuổi.",
    placeholder: "VD: Tại sao bầu trời lại màu xanh?",
    suggestion: "Gợi ý từ giáo viên:",
    translating: "Đang dịch..."
  }
};

type Language = 'English' | 'Korean' | 'Vietnamese';

export function Step9ParentPlan({ data = {}, onChange }: { data: any, onChange: (d: any) => void }) {
  const preparation = data?.preparation || [];
  const activities = data?.activities || [];
  const expectedOutcomes = data?.expectedOutcomes || [];
  const assessmentTips = data?.assessmentTips || [];

  const [qaState, setQaState] = useState<Record<number, { question: string, answer: string, loading: boolean }>>({});
  const [currentLanguage, setCurrentLanguage] = useState<Language>('English');
  const [isTranslating, setIsTranslating] = useState(false);

  const t = uiTranslations[currentLanguage];

  const handleLanguageChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const lang = e.target.value as Language;
    if (lang === currentLanguage) return;
    
    setCurrentLanguage(lang);
    setIsTranslating(true);
    try {
      const translatedData = await translateParentPlan(data, lang);
      onChange(translatedData);
    } catch (error) {
      console.error("Translation failed", error);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleAskQuestion = async (index: number, activity: any) => {
    const state = qaState[index];
    if (!state?.question?.trim()) return;

    setQaState(prev => ({ ...prev, [index]: { ...prev[index], loading: true, answer: '' } }));
    try {
      const answer = await answerChildQuestion(activity.title, activity.instructions, state.question);
      setQaState(prev => ({ ...prev, [index]: { ...prev[index], loading: false, answer } }));
    } catch (error) {
      setQaState(prev => ({ ...prev, [index]: { ...prev[index], loading: false, answer: 'Error occurred.' } }));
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

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-medium">{t.title}</h2>
          <p className="text-gray-500">{t.subtitle}</p>
        </div>
        
        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border shadow-sm">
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

      <div className="bg-white p-6 rounded-xl shadow-sm border space-y-8">
        {/* What to Prepare */}
        <div>
          <h3 className="text-lg font-medium mb-4">{t.prepare}</h3>
          <div className="space-y-4">
            {preparation.map((item: string, index: number) => (
              <EditableBlock 
                key={index}
                label={\`Item \${index + 1}\`}
                initialValue={item}
                onSave={(val) => {
                  const newPrep = [...preparation];
                  newPrep[index] = val;
                  onChange({ ...data, preparation: newPrep });
                }}
                multiline={false}
              />
            ))}
          </div>
        </div>

        {/* Activities */}
        <div className="pt-6 border-t">
          <h3 className="text-lg font-medium mb-4">{t.activities}</h3>
          <div className="space-y-6">
            {activities.map((activity: any, index: number) => (
              <div key={index} className="space-y-4 pb-4 border-b last:border-0 last:pb-0">
                <EditableBlock 
                  label={\`Activity \${index + 1} Title\`}
                  initialValue={activity.title}
                  onSave={(val) => {
                    const newActivities = [...activities];
                    newActivities[index] = { ...activity, title: val };
                    onChange({ ...data, activities: newActivities });
                  }}
                  multiline={false}
                />
                <EditableBlock 
                  label="Instructions"
                  initialValue={activity.instructions}
                  onSave={(val) => {
                    const newActivities = [...activities];
                    newActivities[index] = { ...activity, instructions: val };
                    onChange({ ...data, activities: newActivities });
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
                      className="flex-1 text-sm p-2 rounded-md border focus:outline-none focus:ring-2 bg-white"
                      value={qaState[index]?.question || ''}
                      onChange={(e) => setQaState(prev => ({ ...prev, [index]: { ...prev[index], question: e.target.value } }))}
                      onKeyDown={(e) => e.key === 'Enter' && handleAskQuestion(index, activity)}
                    />
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleAskQuestion(index, activity)}
                      disabled={qaState[index]?.loading || !qaState[index]?.question?.trim()}
                    >
                      {qaState[index]?.loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    </Button>
                  </div>

                  {qaState[index]?.answer && (
                    <div className="mt-3 p-3 bg-white rounded-md border text-sm">
                      <p className="font-medium text-blue-600 mb-1">{t.suggestion}</p>
                      <p className="whitespace-pre-wrap">{qaState[index].answer}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Expected Outcomes */}
        <div className="pt-6 border-t">
          <h3 className="text-lg font-medium mb-4">{t.outcomes}</h3>
          <div className="space-y-4">
            {expectedOutcomes.map((outcome: string, index: number) => (
              <EditableBlock 
                key={index}
                label={\`Outcome \${index + 1}\`}
                initialValue={outcome}
                onSave={(val) => {
                  const newOutcomes = [...expectedOutcomes];
                  newOutcomes[index] = val;
                  onChange({ ...data, expectedOutcomes: newOutcomes });
                }}
                multiline={false}
              />
            ))}
          </div>
        </div>

        {/* How to Assess */}
        <div className="pt-6 border-t">
          <h3 className="text-lg font-medium mb-4">{t.assess}</h3>
          <div className="space-y-4">
            {assessmentTips.map((tip: string, index: number) => (
              <EditableBlock 
                key={index}
                label={\`Tip \${index + 1}\`}
                initialValue={tip}
                onSave={(val) => {
                  const newTips = [...assessmentTips];
                  newTips[index] = val;
                  onChange({ ...data, assessmentTips: newTips });
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
```
