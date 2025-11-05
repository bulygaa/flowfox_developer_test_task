'use client'

import { useState, useEffect } from 'react'
import CampaignForm from '@/components/CampaignForm'
import PairingInterface from '@/components/PairingInterface'
import CreativesGallery from '@/components/CreativesGallery'
import ConfirmDeleteModal from '@/components/ConfirmDeleteModal'

interface Campaign {
  id: string
  name: string
  industry: string
  audience: string
  tone: string
  description?: string
  headlines: Array<{ id: string; text: string }>
  images: Array<{ id: string; imageUrl: string; prompt: string }>
  creatives: Array<{
    id: string
    headlineId: string
    imageId: string
    headline: { id: string; text: string }
    image: { id: string; imageUrl: string; prompt: string }
  }>
}

type View = 'list' | 'form' | 'campaign'

export default function Home() {
  const [view, setView] = useState<View>('list')
  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [isLoadingCampaigns, setIsLoadingCampaigns] = useState(false)
  const [isGeneratingHeadlines, setIsGeneratingHeadlines] = useState(false)
  const [isGeneratingImages, setIsGeneratingImages] = useState(false)
  const [generatingImagesCount, setGeneratingImagesCount] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean
    campaignId: string | null
    campaignName: string
    isLoading: boolean
  }>({
    isOpen: false,
    campaignId: null,
    campaignName: '',
    isLoading: false
  })

  const handleCampaignSubmit = async (data: {
    name: string
    industry: string
    audience: string
    tone: string
    description?: string
  }) => {
    try {
      const response = await fetch('/api/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error || 'Failed to create campaign')
      }

      setCampaign(result.data.campaign)
      setView('campaign')
      setError(null)
      fetchCampaigns()
    } catch (err) {
      throw err
    }
  }

  const handleGenerateHeadlines = async (count: number = 5) => {
    if (!campaign) return

    setIsGeneratingHeadlines(true)
    setError(null)

    try {
      const response = await fetch('/api/ai/headlines/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId: campaign.id,
          count,
          context: {
            name: campaign.name,
            industry: campaign.industry,
            audience: campaign.audience,
            tone: campaign.tone,
            description: campaign.description || undefined
          }
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(
          errorData.error ||
            `HTTP ${response.status}: Failed to generate headlines`
        )
      }

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error || 'Failed to generate headlines')
      }

      await fetchCampaign(campaign.id)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to generate headlines'
      )
    } finally {
      setIsGeneratingHeadlines(false)
    }
  }

  const handleGenerateImages = async (count: number = 5) => {
    if (!campaign) return

    setIsGeneratingImages(true)
    setGeneratingImagesCount(count)
    setError(null)
    
    // Force immediate update to show placeholders
    console.log('Setting generatingImagesCount to:', count)

    // Start polling for updates
    const pollInterval = setInterval(async () => {
      try {
        await fetchCampaign(campaign.id)
      } catch (err) {
        console.error('Error polling campaign:', err)
      }
    }, 2000) // Poll every 2 seconds

    try {
      const response = await fetch('/api/ai/images/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId: campaign.id,
          count,
          context: {
            industry: campaign.industry,
            audience: campaign.audience,
            tone: campaign.tone,
            description: campaign.description || undefined
          }
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(
          errorData.error ||
            `HTTP ${response.status}: Failed to generate images`
        )
      }

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error || 'Failed to generate images')
      }

      // Final fetch to get all images
      await fetchCampaign(campaign.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate images')
    } finally {
      clearInterval(pollInterval)
      setIsGeneratingImages(false)
      setGeneratingImagesCount(0)
    }
  }

  const handlePair = async (headlineId: string, imageId: string) => {
    if (!campaign) return

    try {
      const response = await fetch('/api/creatives', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId: campaign.id,
          headlineId,
          imageId
        })
      })

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error || 'Failed to create pair')
      }

      await fetchCampaign(campaign.id)
    } catch (err) {
      throw err
    }
  }

  const handleDeleteCreative = async (creativeId: string) => {
    try {
      const response = await fetch(`/api/creatives/${creativeId}`, {
        method: 'DELETE'
      })

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error || 'Failed to delete creative')
      }

      if (campaign) {
        await fetchCampaign(campaign.id)
      }
    } catch (err) {
      throw err
    }
  }

  const fetchCampaign = async (campaignId: string) => {
    try {
      const response = await fetch(`/api/campaigns/${campaignId}`)
      const result = await response.json()

      if (result.success && result.data.campaign) {
        const newCampaign = result.data.campaign
        
        // Update generatingImagesCount based on actual images only if we're generating
        setCampaign(prevCampaign => {
          if (prevCampaign && isGeneratingImages && generatingImagesCount > 0) {
            const previousImagesCount = prevCampaign.images?.length || 0
            const newImagesCount = newCampaign.images?.length || 0
            
            if (newImagesCount > previousImagesCount) {
              // If we have more images, reduce the generating count
              const imagesGenerated = newImagesCount - previousImagesCount
              setGeneratingImagesCount(prevCount => {
                if (prevCount > 0) {
                  const newCount = Math.max(0, prevCount - imagesGenerated)
                  return newCount
                }
                return prevCount
              })
            }
          }
          
          return newCampaign
        })
      }
    } catch (err) {
      console.error('Failed to fetch campaign:', err)
    }
  }

  const fetchCampaigns = async () => {
    setIsLoadingCampaigns(true)
    try {
      const response = await fetch('/api/campaigns')
      const result = await response.json()

      if (result.success && result.data.campaigns) {
        setCampaigns(result.data.campaigns)
      }
    } catch (err) {
      console.error('Failed to fetch campaigns:', err)
      setError('Failed to load campaigns')
    } finally {
      setIsLoadingCampaigns(false)
    }
  }

  const handleSelectCampaign = async (campaignId: string) => {
    await fetchCampaign(campaignId)
    setView('campaign')
  }

  useEffect(() => {
    if (view === 'list') {
      fetchCampaigns()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view])

  if (view === 'list') {
    return (
      <>
        <div className='min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8'>
          <div className='max-w-7xl mx-auto'>
            <div className='mb-8'>
              <h1 className='text-3xl font-bold text-gray-900 mb-2'>
                FlowFox Creatives Generator
              </h1>
              <p className='text-gray-600 mb-6'>
                Manage your campaigns and generate AI-powered creatives.
              </p>
              <button
                onClick={() => setView('form')}
                className='bg-blue-600 text-white py-2 px-6 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors'
              >
                + Create New Campaign
              </button>
            </div>

            {error && (
              <div className='mb-6 p-4 bg-red-50 border border-red-200 rounded-lg'>
                <p className='text-sm text-red-600'>{error}</p>
              </div>
            )}

            {isLoadingCampaigns ? (
              <div className='text-center py-12'>
                <p className='text-gray-500'>Loading campaigns...</p>
              </div>
            ) : campaigns.length === 0 ? (
              <div className='bg-white shadow rounded-lg p-12 text-center'>
                <svg
                  className='mx-auto h-12 w-12 text-gray-400'
                  fill='none'
                  viewBox='0 0 24 24'
                  stroke='currentColor'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
                  />
                </svg>
                <h3 className='mt-2 text-sm font-medium text-gray-900'>
                  No campaigns
                </h3>
                <p className='mt-1 text-sm text-gray-500'>
                  Get started by creating a new campaign.
                </p>
                <div className='mt-6'>
                  <button
                    onClick={() => setView('form')}
                    className='inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                  >
                    + Create Campaign
                  </button>
                </div>
              </div>
            ) : (
              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
                {campaigns.map((camp) => (
                  <div
                    key={camp.id}
                    className='bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow'
                  >
                    <div className='p-6'>
                      <div className='flex items-start justify-between mb-2'>
                        <h3
                          className='text-lg font-semibold text-gray-900 cursor-pointer hover:text-blue-600 transition-colors flex-1'
                          onClick={() => handleSelectCampaign(camp.id)}
                        >
                          {camp.name}
                        </h3>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            setDeleteModal({
                              isOpen: true,
                              campaignId: camp.id,
                              campaignName: camp.name,
                              isLoading: false
                            })
                          }}
                          className='ml-2 text-red-600 hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 rounded p-1 transition-colors'
                          title='Delete campaign'
                          type='button'
                        >
                          <svg
                            className='w-5 h-5'
                            fill='none'
                            stroke='currentColor'
                            viewBox='0 0 24 24'
                          >
                            <path
                              strokeLinecap='round'
                              strokeLinejoin='round'
                              strokeWidth={2}
                              d='M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16'
                            />
                          </svg>
                        </button>
                      </div>
                      <div
                        className='space-y-1 mb-4 cursor-pointer'
                        onClick={() => handleSelectCampaign(camp.id)}
                      >
                        <p className='text-sm text-gray-600'>
                          <span className='font-medium'>Industry:</span>{' '}
                          {camp.industry}
                        </p>
                        <p className='text-sm text-gray-600'>
                          <span className='font-medium'>Audience:</span>{' '}
                          {camp.audience}
                        </p>
                        <p className='text-sm text-gray-600'>
                          <span className='font-medium'>Tone:</span> {camp.tone}
                        </p>
                      </div>
                      <div
                        className='flex items-center justify-between text-sm text-gray-500 pt-4 border-t border-gray-200 cursor-pointer'
                        onClick={() => handleSelectCampaign(camp.id)}
                      >
                        <span>{camp.headlines.length} headlines</span>
                        <span>{camp.images.length} images</span>
                        <span>{camp.creatives.length} creatives</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <ConfirmDeleteModal
          isOpen={deleteModal.isOpen}
          onClose={() => {
            if (!deleteModal.isLoading) {
              setDeleteModal({
                isOpen: false,
                campaignId: null,
                campaignName: '',
                isLoading: false
              })
            }
          }}
          onConfirm={async () => {
            if (!deleteModal.campaignId) return

            setDeleteModal((prev) => ({ ...prev, isLoading: true }))

            try {
              const response = await fetch(
                `/api/campaigns/${deleteModal.campaignId}`,
                {
                  method: 'DELETE'
                }
              )

              if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || 'Failed to delete campaign')
              }

              setDeleteModal({
                isOpen: false,
                campaignId: null,
                campaignName: '',
                isLoading: false
              })
              fetchCampaigns()
            } catch (err) {
              setError(
                err instanceof Error ? err.message : 'Failed to delete campaign'
              )
              setDeleteModal((prev) => ({ ...prev, isLoading: false }))
            }
          }}
          title='Delete Campaign'
          message='Are you sure you want to delete this campaign? This action cannot be undone and will also delete all associated headlines, images, and creatives.'
          itemName={deleteModal.campaignName}
          isLoading={deleteModal.isLoading}
        />
      </>
    )
  }

  if (view === 'form') {
    return (
      <div className='min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8'>
        <div className='max-w-2xl mx-auto'>
          <div className='mb-4'>
            <button
              onClick={() => setView('list')}
              className='text-blue-600 hover:text-blue-700 font-medium'
            >
              ← Back to Campaigns
            </button>
          </div>
          <div className='bg-white shadow rounded-lg p-8'>
            <h1 className='text-3xl font-bold text-gray-900 mb-2'>
              Create New Campaign
            </h1>
            <p className='text-gray-600 mb-8'>
              Create a campaign brief to start generating AI-powered headlines
              and images.
            </p>
            <CampaignForm onSubmit={handleCampaignSubmit} />
          </div>
        </div>
      </div>
    )
  }

  if (!campaign) {
    return null
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      <header className='bg-white shadow-sm'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4'>
          <div className='flex justify-between items-center'>
            <div>
              <h1 className='text-2xl font-bold text-gray-900'>
                {campaign.name}
              </h1>
              <p className='text-sm text-gray-500'>
                {campaign.industry} • {campaign.audience} • {campaign.tone}
              </p>
            </div>
            <div className='flex gap-4'>
              <button
                onClick={() => {
                  setView('list')
                  setCampaign(null)
                }}
                className='text-blue-600 hover:text-blue-700 font-medium'
              >
                ← All Campaigns
              </button>
              <button
                onClick={() => {
                  setView('form')
                  setCampaign(null)
                }}
                className='text-blue-600 hover:text-blue-700 font-medium'
              >
                + New Campaign
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        {error && (
          <div className='mb-6 p-4 bg-red-50 border border-red-200 rounded-lg'>
            <p className='text-sm text-red-600'>{error}</p>
          </div>
        )}

        <div className='mb-8 bg-white rounded-lg shadow p-6'>
          <h2 className='text-lg font-semibold text-gray-900 mb-4'>
            Generate Content
          </h2>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>
                Headlines Count
              </label>
              <div className='flex gap-2'>
                <button
                  onClick={() => handleGenerateHeadlines(3)}
                  disabled={isGeneratingHeadlines}
                  className='flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
                >
                  {isGeneratingHeadlines
                    ? 'Generating...'
                    : 'Generate 3 Headlines'}
                </button>
                <button
                  onClick={() => handleGenerateHeadlines(5)}
                  disabled={isGeneratingHeadlines}
                  className='flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
                >
                  {isGeneratingHeadlines
                    ? 'Generating...'
                    : 'Generate 5 Headlines'}
                </button>
              </div>
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>
                Images Count
              </label>
              <div className='flex gap-2'>
                <button
                  onClick={() => handleGenerateImages(3)}
                  disabled={isGeneratingImages}
                  className='flex-1 bg-purple-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
                >
                  {isGeneratingImages ? 'Generating...' : 'Generate 3 Images'}
                </button>
                <button
                  onClick={() => handleGenerateImages(5)}
                  disabled={isGeneratingImages}
                  className='flex-1 bg-purple-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
                >
                  {isGeneratingImages ? 'Generating...' : 'Generate 5 Images'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className='mb-8 bg-white rounded-lg shadow p-6'>
          <h2 className='text-lg font-semibold text-gray-900 mb-4'>
            Pair Headlines & Images
          </h2>
          <PairingInterface
            campaignId={campaign.id}
            headlines={campaign.headlines}
            images={campaign.images}
            creatives={campaign.creatives}
            generatingImagesCount={generatingImagesCount}
            onPair={handlePair}
          />
        </div>

        <div className='bg-white rounded-lg shadow p-6'>
          <h2 className='text-lg font-semibold text-gray-900 mb-4'>
            Creatives Gallery
          </h2>
          <CreativesGallery
            creatives={campaign.creatives || []}
            onDelete={handleDeleteCreative}
          />
        </div>
      </main>

      <ConfirmDeleteModal
        isOpen={deleteModal.isOpen}
        onClose={() => {
          if (!deleteModal.isLoading) {
            setDeleteModal({
              isOpen: false,
              campaignId: null,
              campaignName: '',
              isLoading: false
            })
          }
        }}
        onConfirm={async () => {
          if (!deleteModal.campaignId) return

          setDeleteModal((prev) => ({ ...prev, isLoading: true }))

          try {
            const response = await fetch(
              `/api/campaigns/${deleteModal.campaignId}`,
              {
                method: 'DELETE'
              }
            )

            if (!response.ok) {
              const errorData = await response.json()
              throw new Error(errorData.error || 'Failed to delete campaign')
            }

            setDeleteModal({
              isOpen: false,
              campaignId: null,
              campaignName: '',
              isLoading: false
            })
            fetchCampaigns()
          } catch (err) {
            setError(
              err instanceof Error ? err.message : 'Failed to delete campaign'
            )
            setDeleteModal((prev) => ({ ...prev, isLoading: false }))
          }
        }}
        title='Delete Campaign'
        message='Are you sure you want to delete this campaign? This action cannot be undone and will also delete all associated headlines, images, and creatives.'
        itemName={deleteModal.campaignName}
        isLoading={deleteModal.isLoading}
      />
    </div>
  )
}

