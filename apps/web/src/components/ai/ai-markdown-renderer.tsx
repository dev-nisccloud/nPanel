"use client";

import React, { useMemo } from 'react';
import { marked } from 'marked';
import insane from 'insane';
import { cn } from '@/lib/utils';

interface AiMarkdownRendererProps {
    content: string;
    className?: string;
}

/** Chat images load only from our storage host. Anything else is dropped. */
function keepTrustedChatImage(tag: string): string {
    const match = tag.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const value = (match?.[1] ?? match?.[2] ?? match?.[3] ?? "").trim();
    try {
        const url = new URL(value);
        const host = url.hostname.toLowerCase().replace(/\.$/, "");
        if (url.protocol !== "https:") return "";
        if (url.username || url.password) return "";
        if (url.port && url.port !== "443") return "";
        if (host !== "storage.nisccloud.com") return "";
        return tag;
    } catch {
        return "";
    }
}

/**
 * Component to render sanitized markdown for AI responses
 */
export function AiMarkdownRenderer({ content, className }: AiMarkdownRendererProps) {
    const html = useMemo(() => {
        if (!content) return '';

        // Mark configure options
        marked.setOptions({
            gfm: true,
            breaks: true,
        });

        // Parse markdown to HTML
        const rawHtml = marked.parse(content) as string;

        // Sanitize HTML
        // We use 'insane' which is already a project dependency
        const sanitized = insane(rawHtml, {
            allowedTags: [
                'p', 'br', 'b', 'i', 'strong', 'em', 'strike', 'code', 'pre',
                'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
                'blockquote', 'a', 'hr', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
                'img', 'span', 'div'
            ],
            allowedAttributes: {
                'a': ['href', 'name', 'target', 'title'],
                'img': ['src', 'alt', 'title', 'width', 'height'],
                'code': ['class'],
                'span': ['class'],
                'div': ['class']
            },
        });
        return sanitized.replace(/<img\b[^>]*>/gi, keepTrustedChatImage);
    }, [content]);

    return (
        <div
            className={cn(
                "prose prose-sm dark:prose-invert max-w-none min-w-0 overflow-hidden break-words [overflow-wrap:anywhere]",
                "prose-p:leading-relaxed prose-p:my-1",
                "prose-ul:my-1 prose-ol:my-1",
                "prose-li:my-0.5",
                "prose-headings:my-2 prose-headings:font-semibold",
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
