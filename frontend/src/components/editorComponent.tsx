// components/CodeEditor.tsx

import Editor from '@monaco-editor/react';

type Props = {
  value: string;
  onChange: (value: string) => void;
  language: string;
  readOnly?: boolean;
  height?: string;
};
const CodeEditor = ({
  value,
  onChange,
  language = 'javascript',
  readOnly,
  height = '500px',
}: Props) => {
  return (
    <Editor
      defaultLanguage={language}
      value={value}
      height={height}
      onChange={(val) => onChange(val || '')}
      theme="vs-dark"
      options={{
        fontSize: 14,
        minimap: { enabled: false },
        wordWrap: 'on',
        automaticLayout: true,
        contextmenu: false,
        copyWithSyntaxHighlighting: false,
        readOnly: readOnly,
      }}
    />
  );
};

export default CodeEditor;
