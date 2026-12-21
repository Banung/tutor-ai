"use client";

import { Component, createContext, useContext, type ErrorInfo, type ReactNode } from "react";
import { splitOpenUiCitations } from "@/lib/tutor-ai/openui-citations";
import { createLibrary, defineComponent, Renderer } from "@openuidev/react-lang";
import { z } from "zod";
import { AlertCircle, Info, Lightbulb } from "lucide-react";

type RenderCitation = (sourceNumber: number) => ReactNode;
const CitationContext = createContext<RenderCitation | undefined>(undefined);

function CitationText({ text }: { text: string }) {
  const renderCitation = useContext(CitationContext);
  if (!renderCitation) return text;
  return splitOpenUiCitations(text).map((part, index) => (
    <span key={index}>
      {part.sources.length ? part.sources.map((number, i) => (
        <span key={number}>{i > 0 && ", "}{renderCitation(number)}</span>
      )) : part.text}
    </span>
  ));
}

const Callout = defineComponent({
  name: "Callout",
  description: "Highlighted note or tip inside a Tutor AI card",
  props: z.object({
    tone: z.enum(["info", "warning", "tip"]).default("info"),
    title: z.string(),
    body: z.string(),
  }),
  component: ({ props }) => {
    const toneStyles = {
      info: "border-sky-500/30 bg-sky-500/5 text-sky-900 dark:text-sky-100",
      warning: "border-amber-500/30 bg-amber-500/5 text-amber-900 dark:text-amber-100",
      tip: "border-emerald-500/30 bg-emerald-500/5 text-emerald-900 dark:text-emerald-100",
    }[props.tone ?? "info"];

    const Icon =
      props.tone === "warning"
        ? AlertCircle
        : props.tone === "tip"
          ? Lightbulb
          : Info;

    return (
      <div className={`rounded-xl border px-4 py-3 text-sm ${toneStyles}`}>
        <div className="mb-1 flex items-center gap-2 font-medium">
          <Icon className="size-4 shrink-0" />
          <span>{props.title}</span>
        </div>
        <p className="whitespace-pre-wrap text-muted-foreground"><CitationText text={props.body} /></p>
      </div>
    );
  },
});

const ComparisonTable = defineComponent({
  name: "ComparisonTable",
  description: "Clean responsive comparison table",
  props: z.object({
    headers: z.array(z.string()),
    rows: z.array(z.array(z.string())),
  }),
  component: ({ props }) => (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-muted/60">
          <tr>
            {props.headers.map((header, idx) => (
              <th
                key={`${header}-${idx}`}
                className="border-b border-border px-3 py-2 font-semibold text-foreground"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {props.rows.map((row, rowIdx) => (
            <tr
              key={rowIdx}
              className="border-b border-border/60 last:border-b-0 odd:bg-background even:bg-muted/20"
            >
              {row.map((cell, cellIdx) => (
                <td key={cellIdx} className="px-3 py-2 text-muted-foreground">
                  <CitationText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ),
});

const KeyValueList = defineComponent({
  name: "KeyValueList",
  description: "List of label/value summary pairs",
  props: z.object({
    items: z.array(
      z.object({
        label: z.string(),
        value: z.string(),
      })
    ),
  }),
  component: ({ props }) => (
    <dl className="divide-y divide-border/70 rounded-xl border border-border">
      {props.items.map((item, idx) => (
        <div
          key={`${item.label}-${idx}`}
          className="flex flex-col gap-0.5 px-4 py-2.5 text-sm sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
        >
          <dt className="font-medium text-foreground">{item.label}</dt>
          <dd className="text-muted-foreground sm:text-right"><CitationText text={item.value} /></dd>
        </div>
      ))}
    </dl>
  ),
});

const StepList = defineComponent({
  name: "StepList",
  description: "Ordered list of steps for explanations or procedures",
  props: z.object({
    steps: z.array(
      z.object({
        title: z.string(),
        detail: z.string(),
      })
    ),
  }),
  component: ({ props }) => (
    <ol className="space-y-3">
      {props.steps.map((step, idx) => (
        <li key={idx} className="flex gap-3 text-sm">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
            {idx + 1}
          </span>
          <div className="min-w-0">
            <p className="font-medium text-foreground">{step.title}</p>
            <p className="mt-0.5 whitespace-pre-wrap text-muted-foreground"><CitationText text={step.detail} /></p>
          </div>
        </li>
      ))}
    </ol>
  ),
});

const BarChart = defineComponent({
  name: "BarChart",
  description: "Simple horizontal bar chart for numeric comparisons",
  props: z.object({
    title: z.string(),
    items: z.array(
      z.object({
        label: z.string(),
        value: z.number(),
      })
    ),
  }),
  component: ({ props }) => {
    const maxValue = Math.max(
      1,
      ...props.items.map((item) => (Number.isFinite(item.value) ? Math.abs(item.value) : 0))
    );

    return (
      <div className="rounded-xl border border-border bg-muted/20 p-4">
        <p className="mb-3 text-sm font-medium text-foreground">{props.title}</p>
        <div className="space-y-2.5">
          {props.items.map((item, idx) => {
            const safeVal = Number.isFinite(item.value) ? Math.max(0, item.value) : 0;
            const widthPct = Math.round((safeVal / maxValue) * 100);
            return (
              <div key={`${item.label}-${idx}`} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">{item.label}</span>
                  <span className="tabular-nums text-muted-foreground">{item.value}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  },
});

const Card = defineComponent({
  name: "Card",
  description: "Container card wrapping Tutor AI interactive UI components",
  props: z.object({
    title: z.string(),
    children: z.array(z.any()),
  }),
  component: ({ props, renderNode }) => (
    <section
      aria-label={props.title}
      className="not-prose my-5 overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm"
    >
      <div className="border-b border-border px-5 py-3.5">
        <h3 className="text-sm font-semibold text-foreground">{props.title}</h3>
      </div>
      <div className="space-y-4 p-5">
        {props.children.map((child, idx) => (
          <div key={idx}>{renderNode(child)}</div>
        ))}
      </div>
    </section>
  ),
});

export const tutorOpenUILibrary = createLibrary({
  root: "Card",
  components: [Card, Callout, ComparisonTable, KeyValueList, StepList, BarChart],
});

class OpenUIErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    void _error;
    void _info;
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function TutorOpenUIRenderer({
  code,
  isStreaming = false,
  renderCitation,
}: {
  code: string;
  isStreaming?: boolean;
  renderCitation?: RenderCitation;
}) {
  const fallback = (
    <pre className="my-4 overflow-x-auto rounded-xl border border-border bg-muted/40 p-4 text-xs leading-relaxed text-muted-foreground">
      {code}
    </pre>
  );

  return (
    <OpenUIErrorBoundary fallback={fallback}>
      <CitationContext.Provider value={renderCitation}>
        <Renderer response={code} library={tutorOpenUILibrary} isStreaming={isStreaming} />
      </CitationContext.Provider>
    </OpenUIErrorBoundary>
  );
}
