"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Button, Group, Modal, Select, SimpleGrid, Stack, Text, Textarea } from "@mantine/core";
import type { AnalysisResult } from "@/domain/analysis/schema";
import { categoryLabels, riskLabels } from "@/features/analysis-queue/labels";
import { editAnalysisSchema, type EditAnalysisInput } from "@/features/analysis-detail/schemas";

interface EditAnalysisDialogProps {
  open: boolean;
  analysis: AnalysisResult;
  saving: boolean;
  onClose: () => void;
  onSave: (input: EditAnalysisInput) => void;
}

const categoryOptions = Object.entries(categoryLabels).map(([value, label]) => ({ value, label }));
const riskOptions = Object.entries(riskLabels).map(([value, label]) => ({ value, label }));
const sentimentOptions = ["positive", "neutral", "negative"].map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }));

export function EditAnalysisDialog({ open, analysis, saving, onClose, onSave }: EditAnalysisDialogProps) {
  const { control, handleSubmit, reset, formState: { errors, isDirty } } = useForm<EditAnalysisInput>({
    resolver: zodResolver(editAnalysisSchema),
    defaultValues: { summary: analysis.summary, category: analysis.category, sentiment: analysis.sentiment, riskLevel: analysis.riskLevel, detectedIssuesText: analysis.detectedIssues.join("\n"), suggestedAction: analysis.suggestedAction },
  });

  useEffect(() => {
    if (open) reset({ summary: analysis.summary, category: analysis.category, sentiment: analysis.sentiment, riskLevel: analysis.riskLevel, detectedIssuesText: analysis.detectedIssues.join("\n"), suggestedAction: analysis.suggestedAction });
  }, [analysis, open, reset]);

  return (
    <Modal opened={open} onClose={onClose} closeOnClickOutside={!saving} closeOnEscape={!saving} size="lg" title={<Stack gap={2}><Text fw={650}>Edit AI analysis</Text><Text size="xs" c="dimmed">Your edits become the reviewed source of truth.</Text></Stack>}>
      <Stack component="form" id="edit-analysis-form" onSubmit={handleSubmit(onSave)} gap="md">
        <Controller name="summary" control={control} render={({ field }) => <Textarea {...field} label="Summary" autosize minRows={3} error={errors.summary?.message} />} />
        <SimpleGrid cols={{ base: 1, sm: 3 }}>
          <Controller name="category" control={control} render={({ field }) => <Select {...field} label="Category" data={categoryOptions} error={errors.category?.message} />} />
          <Controller name="riskLevel" control={control} render={({ field }) => <Select {...field} label="Risk level" data={riskOptions} error={errors.riskLevel?.message} />} />
          <Controller name="sentiment" control={control} render={({ field }) => <Select {...field} label="Sentiment" data={sentimentOptions} />} />
        </SimpleGrid>
        <Controller name="detectedIssuesText" control={control} render={({ field }) => <Textarea {...field} label="Detected issues" description="Enter one issue per line" autosize minRows={3} error={errors.detectedIssuesText?.message} />} />
        <Controller name="suggestedAction" control={control} render={({ field }) => <Textarea {...field} label="Suggested action" autosize minRows={3} error={errors.suggestedAction?.message} />} />
        <Group justify="flex-end" mt="xs"><Button variant="subtle" color="gray" onClick={onClose} disabled={saving}>Cancel</Button><Button type="submit" color="violet" loading={saving} disabled={!isDirty}>Save changes</Button></Group>
      </Stack>
    </Modal>
  );
}
