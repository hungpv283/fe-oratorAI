import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft, Upload, FileAudio, Send, RefreshCw, Trash2,
  BarChart3, CheckCircle, XCircle, Clock
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { PresentationStatusBadge, ApprovalBadge } from '@/components/shared/StatusBadge';
import Spinner from '@/components/ui/Spinner';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import presentationApi from '@/services/api/presentationApi';
import toast from 'react-hot-toast';
import type { Presentation } from '@/types/presentation.types';

const PresentationDetailPage: React.FC = () => {
  const { presentationId } = useParams<{ presentationId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [slideFile, setSlideFile] = useState<File | null>(null);
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const id = Number(presentationId);

  const { data, isLoading } = useQuery({
    queryKey: ['presentation', id],
    queryFn: () => presentationApi.getPresentationById(id),
    refetchInterval: (query) => {
      const status = (query.state.data?.data?.data as Presentation)?.status;
      return status === 'processing' ? 5000 : false;
    },
  });

  const presentation = data?.data?.data as Presentation | undefined;

  const uploadSlideMutation = useMutation({
    mutationFn: () => presentationApi.uploadSlide(id, slideFile!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['presentation', id] });
      setSlideFile(null);
      toast.success('Slide uploaded successfully');
    },
    onError: () => toast.error('Failed to upload slide'),
  });

  const uploadMediaMutation = useMutation({
    mutationFn: () => presentationApi.uploadMedia(id, mediaFile!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['presentation', id] });
      setMediaFile(null);
      toast.success('Media uploaded successfully');
    },
    onError: () => toast.error('Failed to upload media'),
  });

  const submitMutation = useMutation({
    mutationFn: () => presentationApi.submitPresentation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['presentation', id] });
      toast.success('Presentation submitted for analysis!');
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Submit failed.';
      toast.error(msg);
    },
  });

  const resubmitMutation = useMutation({
    mutationFn: () => presentationApi.resubmitPresentation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['presentation', id] });
      toast.success('Resubmitted for processing!');
    },
    onError: () => toast.error('Resubmit failed.'),
  });

  const deleteMutation = useMutation({
    mutationFn: () => presentationApi.deletePresentation(id),
    onSuccess: () => {
      toast.success('Presentation deleted');
      navigate('/student/presentations');
    },
    onError: () => toast.error('Failed to delete'),
  });

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" label="Loading..." /></div>;
  if (!presentation) return <div className="text-center py-20 text-muted">Presentation not found.</div>;

  const isEditable = presentation.status === 'draft';
  const isFailed = presentation.status === 'failed';
  const isDone = presentation.status === 'done';

  return (
    <div className="space-y-6 page-enter">
      {/* Header */}
      <div className="flex items-start gap-4">
        <button
          onClick={() => navigate('/student/presentations')}
          className="p-2 rounded-lg hover:bg-gray-100 text-muted mt-0.5"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-dark">{presentation.title}</h1>
            <PresentationStatusBadge status={presentation.status} />
            <ApprovalBadge approved={presentation.instructorApproved} />
          </div>
          {presentation.description && (
            <p className="text-muted text-sm mt-1">{presentation.description}</p>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          icon={<Trash2 size={14} />}
          onClick={() => setConfirmDelete(true)}
          className="text-red-500 hover:text-red-600 hover:bg-red-50"
        >
          Delete
        </Button>
      </div>

      {/* Processing status indicator */}
      {presentation.status === 'processing' && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 flex items-center gap-4">
          <Clock size={20} className="text-amber-600 animate-pulse shrink-0" />
          <div>
            <p className="text-sm font-semibold text-amber-800">Processing your presentation…</p>
            <p className="text-xs text-amber-700 mt-0.5">This may take a few minutes. The page auto-refreshes.</p>
          </div>
        </div>
      )}

      {presentation.status === 'done' && (
        <div className="bg-green-50 border border-green-200 rounded-xl px-5 py-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <CheckCircle size={20} className="text-green-600 shrink-0" />
            <p className="text-sm font-semibold text-green-800">Analysis complete! View your results.</p>
          </div>
          <Link to={`/student/presentations/${id}/results`}>
            <Button size="sm" icon={<BarChart3 size={14} />}>View Analysis</Button>
          </Link>
        </div>
      )}

      {isFailed && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-5 py-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <XCircle size={20} className="text-red-600 shrink-0" />
            <p className="text-sm font-semibold text-red-800">Processing failed. You can resubmit below.</p>
          </div>
          <Button
            size="sm"
            variant="danger"
            icon={<RefreshCw size={14} />}
            onClick={() => resubmitMutation.mutate()}
            loading={resubmitMutation.isPending}
          >
            Resubmit
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload Slide */}
        <Card>
          <CardHeader>
            <CardTitle>Presentation Slides</CardTitle>
          </CardHeader>
          {presentation.slides && presentation.slides.length > 0 ? (
            <div className="mb-4 p-3 bg-surface rounded-lg">
              <p className="text-sm text-dark font-medium">
                {presentation.slides[0].fileFormat.toUpperCase()} file uploaded
              </p>
              <a
                href={presentation.slides[0].fileUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-brand hover:underline mt-0.5 block"
              >
                View file
              </a>
            </div>
          ) : null}
          {isEditable && (
            <div className="space-y-3">
              <label className="block">
                <span className="text-sm font-semibold text-dark block mb-1.5">
                  {presentation.slides?.length ? 'Replace Slide File' : 'Upload Slide File'}
                </span>
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-brand transition-colors cursor-pointer">
                  <Upload size={24} className="mx-auto text-muted mb-2" />
                  <p className="text-sm text-muted">Click or drag to upload .pptx, .pdf</p>
                  <input
                    type="file"
                    className="hidden"
                    accept=".pptx,.pdf,.ppt"
                    onChange={(e) => setSlideFile(e.target.files?.[0] || null)}
                    id="slide-upload"
                  />
                </div>
              </label>
              {slideFile && (
                <div className="flex items-center justify-between p-3 bg-brand-50 rounded-lg">
                  <span className="text-sm text-brand truncate">{slideFile.name}</span>
                  <Button
                    size="sm"
                    onClick={() => uploadSlideMutation.mutate()}
                    loading={uploadSlideMutation.isPending}
                  >
                    Upload
                  </Button>
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Upload Media */}
        <Card>
          <CardHeader>
            <CardTitle>Audio / Video Recording</CardTitle>
          </CardHeader>
          {presentation.audioRecord && (
            <div className="mb-4 p-3 bg-surface rounded-lg">
              <p className="text-sm text-dark font-medium">
                {presentation.audioRecord.fileFormat.toUpperCase()} file uploaded
                {presentation.audioRecord.durationSeconds && (
                  <span className="text-muted ml-1">
                    ({Math.round(presentation.audioRecord.durationSeconds / 60)}m)
                  </span>
                )}
              </p>
              <a
                href={presentation.audioRecord.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-brand hover:underline mt-0.5 block"
              >
                Listen / View
              </a>
            </div>
          )}
          {isEditable && (
            <div className="space-y-3">
              <label className="block">
                <span className="text-sm font-semibold text-dark block mb-1.5">
                  {presentation.audioRecord ? 'Replace Recording' : 'Upload Recording'}
                </span>
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-brand transition-colors cursor-pointer">
                  <FileAudio size={24} className="mx-auto text-muted mb-2" />
                  <p className="text-sm text-muted">MP3, MP4, WAV, M4A supported</p>
                  <input
                    type="file"
                    className="hidden"
                    accept=".mp3,.mp4,.wav,.m4a,.webm"
                    onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
                    id="media-upload"
                  />
                </div>
              </label>
              {mediaFile && (
                <div className="flex items-center justify-between p-3 bg-brand-50 rounded-lg">
                  <span className="text-sm text-brand truncate">{mediaFile.name}</span>
                  <Button
                    size="sm"
                    onClick={() => uploadMediaMutation.mutate()}
                    loading={uploadMediaMutation.isPending}
                  >
                    Upload
                  </Button>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>

      {/* Submit Button */}
      {isEditable && (
        <div className="flex justify-end">
          <Button
            size="lg"
            icon={<Send size={16} />}
            onClick={() => submitMutation.mutate()}
            loading={submitMutation.isPending}
            disabled={!presentation.slides?.length || !presentation.audioRecord}
          >
            Submit for Analysis
          </Button>
        </div>
      )}

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => deleteMutation.mutate()}
        title="Delete Presentation"
        description="This action cannot be undone. All associated data will be permanently deleted."
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
      />
    </div>
  );
};

export default PresentationDetailPage;
