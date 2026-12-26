"use client";
import { TextArea } from "@astryxdesign/core/TextArea";
import { MAX_WORDS, setWords, useWords } from "@/lib/words";

export const OwnWords = () => <TextArea label="Say it here first, if you like" isOptional rows={3} maxLength={MAX_WORDS} value={useWords()} onChange={setWords}
  description="It stays in this browser tab. If you book, you can share it with your psychiatrist, change it or delete it." />;
