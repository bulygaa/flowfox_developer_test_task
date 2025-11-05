'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Tone } from '@/lib/types';

const campaignSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  industry: z.string().min(1, 'Industry is required'),
  audience: z.string().min(1, 'Target audience is required'),
  tone: z.enum(['professional', 'casual', 'exciting', 'trustworthy']),
  description: z.string().optional(),
});

type CampaignFormData = z.infer<typeof campaignSchema>;

interface CampaignFormProps {
  onSubmit: (data: CampaignFormData) => Promise<void>;
}

export default function CampaignForm({ onSubmit }: CampaignFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CampaignFormData>({
    resolver: zodResolver(campaignSchema),
    mode: 'onSubmit',
    reValidateMode: 'onBlur',
  });

  const onFormSubmit = async (data: CampaignFormData) => {
    setIsSubmitting(true);
    setError(null);
    
    try {
      await onSubmit(data);
      reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create campaign');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      <div className="relative">
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
          Campaign Name <span className="text-red-500">*</span>
        </label>
        <input
          id="name"
          {...register('name')}
          type="text"
          className={`w-full px-4 py-2 border rounded-lg text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            errors.name ? 'border-red-500' : 'border-gray-300'
          }`}
          disabled={isSubmitting}
        />
        {errors.name && (
          <p className="absolute top-full left-0 mt-1 text-sm text-red-600 bg-white px-1 z-10">
            {errors.name.message}
          </p>
        )}
      </div>

      <div className="relative">
        <label htmlFor="industry" className="block text-sm font-medium text-gray-700 mb-2">
          Industry <span className="text-red-500">*</span>
        </label>
        <input
          id="industry"
          {...register('industry')}
          type="text"
          placeholder="e.g., Insurance, SaaS, Real Estate"
          className={`w-full px-4 py-2 border rounded-lg text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            errors.industry ? 'border-red-500' : 'border-gray-300'
          }`}
          disabled={isSubmitting}
        />
        {errors.industry && (
          <p className="absolute top-full left-0 mt-1 text-sm text-red-600 bg-white px-1 z-10">
            {errors.industry.message}
          </p>
        )}
      </div>

      <div className="relative">
        <label htmlFor="audience" className="block text-sm font-medium text-gray-700 mb-2">
          Target Audience <span className="text-red-500">*</span>
        </label>
        <input
          id="audience"
          {...register('audience')}
          type="text"
          placeholder="e.g., Small business owners, Millennials"
          className={`w-full px-4 py-2 border rounded-lg text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            errors.audience ? 'border-red-500' : 'border-gray-300'
          }`}
          disabled={isSubmitting}
        />
        {errors.audience && (
          <p className="absolute top-full left-0 mt-1 text-sm text-red-600 bg-white px-1 z-10">
            {errors.audience.message}
          </p>
        )}
      </div>

      <div className="relative">
        <label htmlFor="tone" className="block text-sm font-medium text-gray-700 mb-2">
          Tone <span className="text-red-500">*</span>
        </label>
        <select
          id="tone"
          {...register('tone')}
          className={`w-full px-4 py-2 border rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            errors.tone ? 'border-red-500' : 'border-gray-300'
          }`}
          disabled={isSubmitting}
        >
          <option value="" className="text-gray-500">Select a tone</option>
          <option value="professional">Professional</option>
          <option value="casual">Casual</option>
          <option value="exciting">Exciting</option>
          <option value="trustworthy">Trustworthy</option>
        </select>
        {errors.tone && (
          <p className="absolute top-full left-0 mt-1 text-sm text-red-600 bg-white px-1 z-10">
            {errors.tone.message}
          </p>
        )}
      </div>

      <div className="relative">
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
          Description (Optional)
        </label>
        <textarea
          id="description"
          {...register('description')}
          rows={4}
          placeholder="Additional context about the campaign..."
          className={`w-full px-4 py-2 border rounded-lg text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            errors.description ? 'border-red-500' : 'border-gray-300'
          }`}
          disabled={isSubmitting}
        />
        {errors.description && (
          <p className="absolute top-full left-0 mt-1 text-sm text-red-600 bg-white px-1 z-10">
            {errors.description.message}
          </p>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isSubmitting ? 'Creating Campaign...' : 'Create Campaign'}
      </button>
    </form>
  );
}

