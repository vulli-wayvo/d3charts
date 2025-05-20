// src/app/work-requests/create/additional-info-step.tsx
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormDescription, FormLabel } from '@/components/ui/form';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, X, FileText, Info } from 'lucide-react';
import { TextInput } from '@/components/core/page/fields';
import { useAddCOPWorkRequestsStore } from '../../hooks/use-store';
import { useCurrentRow } from '@/components/core/hooks/useStoreHooks';
import { assertExists } from '@/components/core/utils/assert';

const additionalInfoSchema = z.object({
  postOrders: z.string().min(1, 'Post orders are required'),
});

type AdditionalInfoValues = z.infer<typeof additionalInfoSchema>;

export function AdditionalInfoStep() {
  const [file, setFile] = useState<File | null>(null);
  const editWorkRequestStore = useAddCOPWorkRequestsStore();
  const row = useCurrentRow(editWorkRequestStore);
  assertExists(row, 'Missing row!');

  const form = useForm<AdditionalInfoValues>({
    resolver: zodResolver(additionalInfoSchema),
    defaultValues: {
      postOrders: '',
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setFile(e.target.files[0]);
    }
  };

  const removeFile = () => {
    setFile(null);
  };

  return (
    <Form {...form}>
      <form className="space-y-6">
        <TextInput
          value={row.instructions ?? ''}
          onChange={(value) => editWorkRequestStore.setValue('instructions', value)}
          label="Post Orders and Other Details"
          helpText="Include any specific details about the assignment, special instructions, or requirements"
          placeholder="Enter specific instructions, requirements, or post orders for the security guards..."
          labelOnTop
          multiline
          required
        />

        <div className="space-y-2">
          <FormLabel>Supporting Documents (Optional)</FormLabel>

          {!file ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center p-6 text-center">
                <input
                  type="file"
                  id="document-upload"
                  className="hidden"
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                />
                <label htmlFor="document-upload" className="cursor-pointer">
                  <Upload className="mx-auto h-12 w-12 text-[var(--muted-foreground)]" />
                  <p className="mt-2 font-medium text-sm">Click to upload or drag and drop</p>
                  <p className="text-[var(--muted-foreground)] text-xs">PDF, DOC, DOCX, JPG, PNG (Max 10MB)</p>
                </label>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="h-8 w-8 text-[var(--primary)]" />
                    <div>
                      <p className="font-medium text-sm">{file.name}</p>
                      <p className="text-[var(--muted-foreground)] text-xs">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <Button onClick={removeFile} variant="ghost" size="icon" className="text-[var(--destructive)]">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <FormDescription>
            Upload any relevant documents that provide additional context or requirements
          </FormDescription>
        </div>

        <Alert variant="info" className="flex items-start">
          <Info className="h-4 w-4 bg-accent" />
          <AlertDescription>You can modify the uploaded document at any time until a bid is accepted.</AlertDescription>
        </Alert>
      </form>
    </Form>
  );
}
