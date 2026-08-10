import type { ToolDefinition, ToolKind } from '@/types';

const LANGUAGES = [
  { value: 'uz', labelKey: 'languages.uzbek' },
  { value: 'ru', labelKey: 'languages.russian' },
  { value: 'en', labelKey: 'languages.english' },
];

const LEVELS = [
  { value: 'high-school', labelKey: 'levels.highSchool' },
  { value: 'bachelor', labelKey: 'levels.bachelor' },
  { value: 'master', labelKey: 'levels.master' },
  { value: 'phd', labelKey: 'levels.phd' },
];

const CITATION_STYLES = [
  { value: 'APA', labelKey: 'citations.apa' },
  { value: 'MLA', labelKey: 'citations.mla' },
  { value: 'Chicago', labelKey: 'citations.chicago' },
  { value: 'IEEE', labelKey: 'citations.ieee' },
  { value: 'GOST', labelKey: 'citations.gost' },
];

export const TOOLS: ToolDefinition[] = [
  {
    kind: 'course-work',
    titleKey: 'tools.courseWork',
    descriptionKey: 'tools.courseWorkDescription',
    icon: 'BookOpen',
    fields: [
      { key: 'topic', labelKey: 'fields.topic', kind: 'text', placeholderKey: 'fields.topicPlaceholder', required: true },
      { key: 'subject', labelKey: 'fields.subject', kind: 'text', placeholderKey: 'fields.subjectPlaceholder' },
      { key: 'language', labelKey: 'fields.language', kind: 'select', options: LANGUAGES },
      { key: 'level', labelKey: 'fields.level', kind: 'select', options: LEVELS },
      { key: 'length', labelKey: 'fields.length', kind: 'select', options: [
        { value: 'short', labelKey: 'lengths.short' },
        { value: 'medium', labelKey: 'lengths.medium' },
        { value: 'long', labelKey: 'lengths.long' },
      ] },
      { key: 'structure', labelKey: 'fields.structure', kind: 'select', options: [
        { value: 'standard', labelKey: 'structures.standard' },
        { value: 'extended', labelKey: 'structures.extended' },
      ] },
      { key: 'citation', labelKey: 'fields.citation', kind: 'select', options: CITATION_STYLES },
    ],
  },
  {
    kind: 'presentation',
    titleKey: 'tools.presentation',
    descriptionKey: 'tools.presentationDescription',
    icon: 'Presentation',
    fields: [
      { key: 'topic', labelKey: 'fields.topic', kind: 'text', placeholderKey: 'fields.topicPlaceholder', required: true },
      { key: 'slides', labelKey: 'fields.slides', kind: 'select', options: [
        { value: '5', labelKey: 'slides.five' },
        { value: '10', labelKey: 'slides.ten' },
        { value: '15', labelKey: 'slides.fifteen' },
        { value: '20', labelKey: 'slides.twenty' },
      ] },
      { key: 'language', labelKey: 'fields.language', kind: 'select', options: LANGUAGES },
      { key: 'style', labelKey: 'fields.style', kind: 'select', options: [
        { value: 'academic', labelKey: 'styles.academic' },
        { value: 'minimal', labelKey: 'styles.minimal' },
        { value: 'creative', labelKey: 'styles.creative' },
      ] },
      { key: 'audience', labelKey: 'fields.audience', kind: 'select', options: LEVELS },
      { key: 'speakerNotes', labelKey: 'fields.speakerNotes', kind: 'select', options: [
        { value: 'yes', labelKey: 'common.yes' },
        { value: 'no', labelKey: 'common.no' },
      ] },
    ],
  },
  {
    kind: 'quiz',
    titleKey: 'tools.quiz',
    descriptionKey: 'tools.quizDescription',
    icon: 'ListChecks',
    fields: [
      { key: 'subject', labelKey: 'fields.subject', kind: 'text', placeholderKey: 'fields.subjectPlaceholder', required: true },
      { key: 'topic', labelKey: 'fields.topic', kind: 'text', placeholderKey: 'fields.topicPlaceholder' },
      { key: 'count', labelKey: 'fields.questionCount', kind: 'select', options: [
        { value: '5', labelKey: 'counts.five' },
        { value: '10', labelKey: 'counts.ten' },
        { value: '15', labelKey: 'counts.fifteen' },
        { value: '20', labelKey: 'counts.twenty' },
      ] },
      { key: 'difficulty', labelKey: 'fields.difficulty', kind: 'select', options: [
        { value: 'easy', labelKey: 'difficulty.easy' },
        { value: 'medium', labelKey: 'difficulty.medium' },
        { value: 'hard', labelKey: 'difficulty.hard' },
      ] },
      { key: 'questionType', labelKey: 'fields.questionType', kind: 'select', options: [
        { value: 'multiple-choice', labelKey: 'questionTypes.multipleChoice' },
        { value: 'true-false', labelKey: 'questionTypes.trueFalse' },
        { value: 'open-ended', labelKey: 'questionTypes.openEnded' },
        { value: 'mixed', labelKey: 'questionTypes.mixed' },
      ] },
      { key: 'language', labelKey: 'fields.language', kind: 'select', options: LANGUAGES },
      { key: 'answers', labelKey: 'fields.includeAnswers', kind: 'select', options: [
        { value: 'yes', labelKey: 'common.yes' },
        { value: 'no', labelKey: 'common.no' },
      ] },
    ],
  },
  {
    kind: 'research-paper',
    titleKey: 'tools.researchPaper',
    descriptionKey: 'tools.researchPaperDescription',
    icon: 'Microscope',
    fields: [
      { key: 'topic', labelKey: 'fields.topic', kind: 'text', placeholderKey: 'fields.topicPlaceholder', required: true },
      { key: 'question', labelKey: 'fields.researchQuestion', kind: 'textarea', placeholderKey: 'fields.researchQuestionPlaceholder', multiline: true },
      { key: 'level', labelKey: 'fields.level', kind: 'select', options: LEVELS },
      { key: 'citation', labelKey: 'fields.citation', kind: 'select', options: CITATION_STYLES },
      { key: 'language', labelKey: 'fields.language', kind: 'select', options: LANGUAGES },
      { key: 'length', labelKey: 'fields.length', kind: 'select', options: [
        { value: 'short', labelKey: 'lengths.short' },
        { value: 'medium', labelKey: 'lengths.medium' },
        { value: 'long', labelKey: 'lengths.long' },
      ] },
    ],
  },
  {
    kind: 'abstract',
    titleKey: 'tools.abstract',
    descriptionKey: 'tools.abstractDescription',
    icon: 'AlignLeft',
    fields: [
      { key: 'topic', labelKey: 'fields.topic', kind: 'text', placeholderKey: 'fields.topicPlaceholder' },
      { key: 'source', labelKey: 'fields.sourceText', kind: 'textarea', placeholderKey: 'fields.sourceTextPlaceholder', multiline: true, required: true },
      { key: 'length', labelKey: 'fields.length', kind: 'select', options: [
        { value: '100', labelKey: 'lengths.words100' },
        { value: '250', labelKey: 'lengths.words250' },
        { value: '500', labelKey: 'lengths.words500' },
      ] },
      { key: 'language', labelKey: 'fields.language', kind: 'select', options: LANGUAGES },
    ],
  },
  {
    kind: 'thesis',
    titleKey: 'tools.thesis',
    descriptionKey: 'tools.thesisDescription',
    icon: 'GraduationCap',
    fields: [
      { key: 'topic', labelKey: 'fields.topic', kind: 'text', placeholderKey: 'fields.topicPlaceholder', required: true },
      { key: 'field', labelKey: 'fields.field', kind: 'text', placeholderKey: 'fields.fieldPlaceholder' },
      { key: 'level', labelKey: 'fields.universityLevel', kind: 'select', options: LEVELS },
      { key: 'structure', labelKey: 'fields.structure', kind: 'select', options: [
        { value: 'standard', labelKey: 'structures.standard' },
        { value: 'extended', labelKey: 'structures.extended' },
      ] },
      { key: 'language', labelKey: 'fields.language', kind: 'select', options: LANGUAGES },
    ],
  },
];

export const TOOL_MAP: Record<ToolKind, ToolDefinition> = Object.fromEntries(
  TOOLS.map((t) => [t.kind, t]),
) as Record<ToolKind, ToolDefinition>;

export function buildToolPrompt(kind: ToolKind, title: string, params: Record<string, string>): string {
  const lines = Object.entries(params)
    .filter(([, v]) => v && v.trim().length > 0)
    .map(([k, v]) => `- ${k}: ${v}`);
  return [
    `Task: ${title}`,
    '',
    'Parameters:',
    ...lines,
    '',
    'Generate the complete academic content now. Use clear markdown structure.',
  ].join('\n');
}
