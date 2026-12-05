"use client";

import { useMemo } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { cn } from '@/lib/utils.ts';

function isTrustedChatImageUrl(value: string | null): boolean {
    if (!value) return false;
    try {
        const url = new URL(value.trim());
        const host = url.hostname.toLowerCase().replace(/\.$/, "");
        if (url.protocol !== "https:") return false;
        if (url.username || url.password) return false;
        if (url.port && url.port !== "443") return false;
        return host === "storage.nisccloud.com";
    } catch {
        return false;
    }
}

// DOMPurify needs a DOM; during the build-time prerender it is unsupported and nothing is rendered.
if (DOMPurify.isSupported) {
    DOMPurify.addHook('afterSanitizeAttributes', (node) => {
        if (node.tagName === 'A') node.setAttribute('rel', 'noopener noreferrer');
        if (node.tagName === 'IMG' && !isTrustedChatImageUrl(node.getAttribute('src'))) {
            node.parentNode?.removeChild(node);
        }
    });
}

interface AiMarkdownRendererProps {
    content: string;
    className?: string;
}

/**
 * Component to render sanitized markdown for AI responses
 */
export function AiMarkdownRenderer({ content, className }: AiMarkdownRendererProps) {
    const html = useMemo(() => {
        if (!content || !DOMPurify.isSupported) return '';

        marked.setOptions({
            gfm: true,
            breaks: true,
        });

        const rawHtml = marked.parse(content) as string;

        return DOMPurify.sanitize(rawHtml, {
            ALLOWED_TAGS: [
                'p', 'br', 'b', 'i', 'strong', 'em', 'del', 'code', 'pre',
                'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
                'blockquote', 'a', 'hr', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
                'img', 'span', 'div'
            ],
            ALLOWED_ATTR: ['href', 'name', 'target', 'title', 'src', 'alt', 'width', 'height', 'class'],
            ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|\/)/i,
        });
    }, [content]);

    return (
        <div
            className={cn(
                "prose prose-sm dark:prose-invert max-w-none min-w-0 overflow-hidden break-words [overflow-wrap:anywhere]",
                "prose-p:leading-relaxed prose-p:my-1 prose-p:text-foreground",
                "prose-ul:my-1 prose-ol:my-1",
                "prose-li:my-0.5 prose-li:text-foreground",
                "prose-headings:my-2 prose-headings:font-semibold prose-headings:text-foreground",
                "prose-strong:font-semibold prose-strong:text-foreground",
                "prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none prose-code:break-all",
                "prose-pre:bg-muted prose-pre:p-2 prose-pre:rounded-lg prose-pre:max-w-full prose-pre:overflow-x-auto",
                "prose-table:my-2 prose-table:border-collapse",
                "prose-th:border prose-th:border-border prose-th:p-1 prose-th:bg-muted/50",
                "prose-td:border prose-td:border-border prose-td:p-1",
                "prose-img:rounded-lg prose-img:my-2 prose-img:max-w-full",
                "prose-a:text-primary prose-a:underline hover:prose-a:no-underline",
                className
            )}
            dangerouslySetInnerHTML={{ __html: html }}
        />
    );
}
