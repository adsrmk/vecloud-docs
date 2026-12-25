'use client';

import { memo, useEffect, useMemo, useRef, useState, type ComponentProps } from 'react';
import { createMarkdownRenderer } from 'fumadocs-core/content/md';
import { usePathname } from 'fumadocs-core/framework';
import Link from 'fumadocs-core/link';
import { remarkGfm } from 'fumadocs-core/mdx-plugins/remark-gfm';
import { flattenTree } from 'fumadocs-core/page-tree';
import { useTreeContext } from 'fumadocs-ui/contexts/tree';
import { ArrowUp, Plus, Square, X } from 'lucide-react';
import { maxMessages, maxQuestionLength } from '@/lib/ask-limits';
import { i18n, type Locale } from '@/lib/i18n';
import type { messages as translations } from '@/lib/translations';

const { Markdown } = createMarkdownRenderer({ remarkPlugins: [remarkGfm] });

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface AskAIProps {
  locale: Locale;
  text: (typeof translations)[Locale]['ask'];
  open: boolean;
  onClose: () => void;
}

export default function AskAI({ locale, text, open, onClose }: AskAIProps) {
  const path = usePathname();
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const request = useRef<AbortController>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  useEffect(() => () => request.current?.abort(), []);

  function scrollToEnd() {
    requestAnimationFrame(() => log.current?.scrollTo({ top: log.current.scrollHeight }));
  }

  async function ask(value: string) {
    const content = value.trim();
    if (!content || busy) return;
    const controller = new AbortController();
    const history: Message[] = [...messages, { role: 'user', content }];
    let answer = '';
    request.current = controller;
    setMessages([...history, { role: 'assistant', content: '' }]);
    setQuestion('');
    setError('');
    setBusy(true);
    scrollToEnd();
    input.current?.focus();

    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locale, path, messages: history.slice(-maxMessages) }),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) {
        setError(response.status === 429 ? text.limited : text.failed);
      } else {
        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
        for (let part = await reader.read(); !part.done; part = await reader.read()) {
          answer += part.value;
          const list = log.current;
          // Follow the answer, unless the reader scrolled up.
          if (list && list.scrollHeight - list.scrollTop - list.clientHeight < 40) scrollToEnd();
          setMessages([...history, { role: 'assistant', content: answer }]);
        }
      }
    } catch {
      if (!controller.signal.aborted) setError(text.failed);
    }

    // A new conversation has started in the meantime.
    if (request.current !== controller) return;
    if (!answer) {
      setMessages(messages);
      setQuestion((current) => current || content);
    }
    setBusy(false);
    scrollToEnd();
  }

  function restart() {
    request.current?.abort();
    request.current = null;
    setMessages([]);
    setError('');
    setBusy(false);
    input.current?.focus();
  }

  return (
    <div
      className="docs-ask"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !event.nativeEvent.isComposing) onClose();
      }}
    >
      <div className="docs-ask-header">
        <h2>{text.title}</h2>
        {messages.length > 0 && (
          <button type="button" className="docs-icon-button" aria-label={text.restart} title={text.restart} onClick={restart}>
            <Plus aria-hidden />
          </button>
        )}
        <button type="button" className="docs-icon-button" aria-label={text.close} title={text.close} onClick={onClose}>
          <X aria-hidden />
        </button>
      </div>

      <div ref={log} className="docs-ask-log" role="log" aria-label={text.title} aria-busy={busy} tabIndex={0}>
        {messages.length === 0 && (
          <>
            <p>{text.intro}</p>
            <ul role="list" className="docs-ask-examples">
              {text.examples.map((example) => (
                <li key={example}>
                  <button type="button" onClick={() => ask(example)}>
                    {example}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        {messages.map((message, index) =>
          message.role === 'user' ? (
            <p key={index} className="docs-ask-question">
              {message.content}
            </p>
          ) : message.content ? (
            <Answer key={index} locale={locale} onNavigate={onClose}>
              {message.content}
            </Answer>
          ) : (
            <p key={index} className="docs-ask-waiting">
              {text.waiting}
            </p>
          ),
        )}
        {error && (
          <p role="alert" className="docs-ask-error">
            {error}
          </p>
        )}
      </div>

      <form
        className="docs-ask-form"
        onSubmit={(event) => {
          event.preventDefault();
          ask(question);
        }}
      >
        <div className="docs-ask-field">
          <textarea
            ref={input}
            rows={2}
            value={question}
            maxLength={maxQuestionLength}
            aria-label={text.placeholder}
            placeholder={text.placeholder}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
              event.preventDefault();
              ask(question);
            }}
          />
          {busy ? (
            <button type="button" aria-label={text.stop} title={text.stop} onClick={() => request.current?.abort()}>
              <Square aria-hidden />
            </button>
          ) : (
            <button type="submit" aria-label={text.send} title={text.send} disabled={!question.trim()}>
              <ArrowUp aria-hidden />
            </button>
          )}
        </div>
        <p>{text.notice}</p>
      </form>
    </div>
  );
}

const Answer = memo(function Answer({
  locale,
  onNavigate,
  children,
}: {
  locale: Locale;
  onNavigate: () => void;
  children: string;
}) {
  const { full } = useTreeContext();
  const components = useMemo(() => {
    const guides = new Set(flattenTree(full.children).map((page) => page.url));
    const prefix = locale === i18n.defaultLanguage ? '' : `/${locale}`;

    function AnswerLink({ href = '', children }: ComponentProps<'a'>) {
      if (/^https:\/\//.test(href))
        return (
          <a href={href} target="_blank" rel="noreferrer">
            {children}
          </a>
        );
      // The assistant reads the English guides. Leave out addresses it made up.
      const url = prefix + href.split('#')[0];
      if (!guides.has(url)) return <>{children}</>;
      return (
        <Link
          href={url}
          prefetch={false}
          onClick={() => {
            // On a phone the panel covers the guide.
            if (window.matchMedia('(max-width: 767px)').matches) onNavigate();
          }}
        >
          {children}
        </Link>
      );
    }
    return { a: AnswerLink, img: () => null };
  }, [full, locale, onNavigate]);

  return (
    <div className="docs-ask-answer">
      <Markdown components={components}>{children}</Markdown>
    </div>
  );
});
