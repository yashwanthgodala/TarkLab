import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { oneDark } from '@codemirror/theme-one-dark';

const EXTENSIONS = [python()];

const BASIC_SETUP = {
  lineNumbers: true,
  highlightActiveLineGutter: true,
  highlightActiveLine: true,
  bracketMatching: true,
  closeBrackets: true,
  indentOnInput: true,
  tabSize: 4,
};

export default function CodeEditor({ value, onChange }) {
  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      theme={oneDark}
      extensions={EXTENSIONS}
      basicSetup={BASIC_SETUP}
      indentWithTab={true}
      height="100%"
      className="h-full"
    />
  );
}
