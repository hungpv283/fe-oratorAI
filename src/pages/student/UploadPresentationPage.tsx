import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Select from '@/components/ui/Select';
import enrollmentApi from '@/services/api/enrollmentApi';
import presentationApi from '@/services/api/presentationApi';
import classApi from '@/services/api/classApi';
import toast from 'react-hot-toast';
import type { Class } from '@/types/class.types';
import type { Topic } from '@/types/course.types';

const schema = z.object({
  classId: z.string().min(1, 'Please select a class'),
  topicId: z.string().min(1, 'Please select a topic'),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  groupCode: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const UploadPresentationPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedClassId, setSelectedClassId] = useState<number | null>(null);

  const { data: classesData } = useQuery({
    queryKey: ['my-classes'],
    queryFn: () => enrollmentApi.getMyClasses(),
  });

  const { data: topicsData } = useQuery({
    queryKey: ['class-topics', selectedClassId],
    queryFn: () => classApi.getTopicsByClass(selectedClassId!),
    enabled: !!selectedClassId,
  });

  const classes = (classesData?.data?.data || []) as Class[];
  const topics = (topicsData?.data?.data || []) as Topic[];

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const watchClassId = watch('classId');

  React.useEffect(() => {
    if (watchClassId) {
      setSelectedClassId(Number(watchClassId));
      setValue('topicId', '');
    }
  }, [watchClassId, setValue]);

  const onSubmit = async (values: FormValues) => {
    try {
      const selectedClass = classes.find((c) => c.classId === Number(values.classId));
      const res = await presentationApi.createPresentation({
        topicId: Number(values.topicId),
        classId: Number(values.classId),
        courseId: selectedClass?.courseId || 0,
        title: values.title,
        description: values.description,
        groupCode: values.groupCode,
      });

      const newId = (res.data?.data as { presentationId: number })?.presentationId;
      toast.success('Presentation created! Now upload your files.');
      navigate(`/student/presentations/${newId}`);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to create presentation.';
      toast.error(msg);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto page-enter">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-gray-100 text-muted">
          <ArrowLeft size={18} />
        </button>
        <PageHeader title="New Presentation" description="Fill in the details then upload your files" />
      </div>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Select
            label="Class"
            placeholder="Select a class"
            options={classes.map((c) => ({
              value: c.classId,
              label: `${c.course?.courseName || c.classCode} — ${c.classCode}`,
            }))}
            error={errors.classId?.message}
            {...register('classId')}
            id="new-pres-class"
            required
          />

          <Select
            label="Topic"
            placeholder={selectedClassId ? 'Select a topic' : 'Select a class first'}
            options={topics.map((t) => ({
              value: t.topicId,
              label: `${t.sequenceNumber}. ${t.topicName}`,
            }))}
            error={errors.topicId?.message}
            {...register('topicId')}
            disabled={!selectedClassId || topics.length === 0}
            id="new-pres-topic"
            required
          />

          <Input
            label="Presentation Title"
            placeholder="e.g., Machine Learning in Healthcare"
            error={errors.title?.message}
            {...register('title')}
            id="new-pres-title"
            required
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-dark">Description <span className="text-muted font-normal">(optional)</span></label>
            <textarea
              className="w-full min-h-24 p-3 rounded-lg border border-gray-200 text-sm text-dark resize-none outline-none focus:ring-2 focus:ring-brand focus:border-brand"
              placeholder="Brief description of your presentation..."
              {...register('description')}
            />
          </div>

          <Input
            label="Group Code"
            placeholder="e.g., GROUP-01 (optional)"
            hint="Leave empty if this is an individual presentation"
            error={errors.groupCode?.message}
            {...register('groupCode')}
            id="new-pres-group"
          />

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting} fullWidth>
              Create Presentation
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default UploadPresentationPage;
