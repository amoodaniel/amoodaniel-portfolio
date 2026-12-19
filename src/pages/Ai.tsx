import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Reveal from '@/components/Reveal';
import Seo from '@/components/Seo';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { site } from '@/data/site';
import {
  aiHero,
  freeGuide,
  paidGuide,
  paidGuideUrl,
  videos,
  unlockPlatforms,
  aiClosing,
  aiDisclosure,
} from '@/data/ai';
import type { AiSource } from '@/data/ai';
import {
  isAiSource,
  isInstagramPostUrl,
  isXStatusUrl,
  readSource,
  readUnlocked,
  writeSource,
  writeUnlocked,
} from '@/lib/ai-unlock';
import { recordAiDownload } from '@/lib/ai-downloads';

/* Home for AI guides, prompts and videos.

   Following on either platform is an honour system. The site cannot verify a
   follow on X or Instagram: step 1 is marked done as
   soon as the Follow button is clicked, and step 2 only checks the link shape.
   See src/lib/ai-unlock.ts. */

const coverClasses = 'w-full max-w-[320px] rounded-lg border border-line object-cover aspect-[409/579]';

const Ai = () => {
  const [searchParams] = useSearchParams();

  /* React state is the source of truth for this visit. localStorage only
     remembers it for next time, and may be unavailable. A recognised from
     query parameter takes priority over the remembered platform. */
  const [unlocked, setUnlocked] = useState<boolean>(() => readUnlocked());
  const [source, setSource] = useState<AiSource>(() => {
    const from = searchParams.get('from');
    return isAiSource(from) ? from : readSource() ?? 'x';
  });
  const [open, setOpen] = useState(false);
  const [followed, setFollowed] = useState(false);
  const [link, setLink] = useState('');
  const [error, setError] = useState('');

  const platform = unlockPlatforms[source];
  const canSubmit = followed && link.trim() !== '';

  useEffect(() => {
    writeSource(source);
  }, [source]);

  const handleSourceChange = (value: string) => {
    if (!isAiSource(value) || value === source) return;
    setSource(value);
    setFollowed(false);
    setLink('');
    setError('');
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    const validLink = source === 'x' ? isXStatusUrl(link) : isInstagramPostUrl(link);
    if (!validLink) {
      setError(platform.invalidLinkError);
      return;
    }
    setError('');
    setUnlocked(true);
    writeUnlocked(true);
  };

  const handleReset = () => {
    setUnlocked(false);
    writeUnlocked(false);
    setFollowed(false);
    setLink('');
    setError('');
  };

  return (
    <div className="min-h-screen bg-ink">
      <Seo
        title="AI videos, guides and prompts | Daniel Amoo"
        description="Free and paid guides, prompts and videos on making realistic AI phone videos with Claude and Higgsfield."
        path="/ai"
      />
      <Navbar />

      <main id="main" className="pt-16 md:pt-[72px]">
        {/* Hero */}
        <section className="section !pb-16" aria-labelledby="ai-heading">
          <div className="container">
            <Reveal>
              <p className="type-meta text-muted-foreground">{aiHero.kicker}</p>
            </Reveal>
            <Reveal delay={150}>
              <h1 id="ai-heading" className="type-display mt-8 max-w-3xl [text-wrap:balance]">
                {aiHero.headline}
              </h1>
            </Reveal>
            <Reveal delay={300}>
              <p className="mt-8 text-muted-foreground type-body-lg max-w-xl">{aiHero.sub}</p>
            </Reveal>
          </div>
        </section>

        {/* Free guide */}
        <section className="section border-t border-line" aria-labelledby="free-guide-heading">
          <div className="container grid md:grid-cols-[320px_1fr] gap-10 md:gap-16 items-center">
            <Reveal>
              <img src={freeGuide.cover} alt={freeGuide.coverAlt} className={coverClasses} />
            </Reveal>
            <div>
              <Reveal>
                <p className="type-meta text-signal">Free guide</p>
              </Reveal>
              <Reveal delay={150}>
                <h2 id="free-guide-heading" className="type-h1 mt-6">
                  {freeGuide.title}
                </h2>
              </Reveal>
              <Reveal delay={300}>
                <p className="mt-6 text-muted-foreground type-body-lg text-left sm:text-justify">
                  {freeGuide.description}
                </p>
              </Reveal>
              <Reveal delay={450}>
                <div className="mt-10">
                  <button type="button" className="btn-primary w-full sm:w-auto" onClick={() => setOpen(true)}>
                    {unlocked ? 'Download the free guide' : 'Unlock the free guide'}
                  </button>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Paid guide */}
        <section className="section border-t border-line" aria-labelledby="paid-guide-heading">
          <div className="container grid md:grid-cols-[1fr_320px] gap-10 md:gap-16 items-center">
            <div className="order-last md:order-none">
              <Reveal>
                <p className="type-meta text-signal">Paid guide</p>
              </Reveal>
              <Reveal delay={150}>
                <h2 id="paid-guide-heading" className="type-h1 mt-6">
                  {paidGuide.title}
                </h2>
              </Reveal>
              <Reveal delay={300}>
                <p className="mt-6 text-muted-foreground type-body-lg text-left sm:text-justify">
                  {paidGuide.description}
                </p>
              </Reveal>
              <Reveal delay={450}>
                <div className="mt-10">
                  {paidGuideUrl ? (
                    <a
                      href={paidGuideUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary w-full sm:w-auto"
                    >
                      Get it on Selar
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="btn-secondary w-full sm:w-auto text-muted-foreground cursor-not-allowed hover:border-line"
                    >
                      Coming soon
                    </button>
                  )}
                </div>
              </Reveal>
            </div>
            <Reveal>
              <img src={paidGuide.cover} alt={paidGuide.coverAlt} className={coverClasses} />
            </Reveal>
          </div>
        </section>

        {/* Videos */}
        <section className="section border-t border-line" aria-labelledby="videos-heading">
          <div className="container">
            <Reveal>
              <h2 id="videos-heading" className="type-h1">
                Videos
              </h2>
            </Reveal>
            <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map((video, i) => (
                <Reveal key={video.url} delay={Math.min(i, 3) * 150}>
                  <article className="flex h-full flex-col rounded-lg border border-line bg-surface overflow-hidden">
                    <img
                      src={video.poster}
                      alt={`Still from the video ${video.title}`}
                      loading="lazy"
                      className="w-full aspect-[4/5] object-cover border-b border-line"
                    />
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="type-h3 text-paper">{video.title}</h3>
                      <p className="mt-3 text-muted-foreground flex-1">{video.note}</p>
                      <p className="mt-6">
                        <a
                          href={video.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link-signal"
                        >
                          {video.label} →
                        </a>
                      </p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Closing band */}
        <section className="border-t border-line py-16" aria-labelledby="ai-closing-heading">
          <div className="container flex flex-col md:flex-row md:items-center md:justify-between gap-8">
            <Reveal>
              <h2 id="ai-closing-heading" className="type-h2 max-w-2xl">
                {aiClosing.text}
              </h2>
            </Reveal>
            <Reveal delay={150} className="shrink-0">
              <a
                href={site.bookCallUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary w-full sm:w-auto"
              >
                {aiClosing.button}
              </a>
            </Reveal>
          </div>
        </section>

        {/* Disclosure */}
        <div className="border-t border-line py-6">
          <p className="container font-mono text-[13px] leading-5 text-muted-foreground">
            {aiDisclosure}
          </p>
        </div>
      </main>

      <Footer />

      {/* Unlock sheet. Radix moves focus into the sheet on open, traps it
          there, closes on Escape and returns focus to the trigger. */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="right"
          /* Focus the sheet itself rather than the link field, so a phone
             keyboard does not cover step 1. Tab then walks the steps in order. */
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            (event.currentTarget as HTMLElement).focus();
          }}
          className="h-[100dvh] max-h-[100dvh] w-full min-w-0 overflow-y-auto overscroll-contain bg-ink border-line p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:max-w-md sm:p-8 sm:pb-[max(2rem,env(safe-area-inset-bottom))] shadow-none outline-none max-md:[&>button:last-child]:h-11 max-md:[&>button:last-child]:w-11 max-md:[&>button:last-child]:flex max-md:[&>button:last-child]:items-center max-md:[&>button:last-child]:justify-center"
        >
          <SheetHeader className="text-left space-y-3 pr-8 max-md:pr-14">
            <SheetTitle className="font-display font-bold tracking-[-0.01em] text-[26px] leading-8 text-paper">Unlock the free guide</SheetTitle>
            <SheetDescription className="text-base text-muted-foreground">
              Two steps, once. Then the download is yours on this device.
            </SheetDescription>
          </SheetHeader>

          <Tabs value={source} onValueChange={handleSourceChange} className="mt-8">
            <TabsList className="grid h-auto w-full grid-cols-2 rounded-md border border-line bg-surface p-1">
              {(Object.keys(unlockPlatforms) as AiSource[]).map((key) => (
                <TabsTrigger
                  key={key}
                  value={key}
                  className="min-w-0 min-h-11 whitespace-normal rounded-sm px-2 sm:px-3 py-2 text-center text-sm text-muted-foreground data-[state=active]:bg-paper data-[state=active]:text-ink data-[state=active]:shadow-none"
                >
                  {unlockPlatforms[key].choiceLabel}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {unlocked ? (
            <div className="mt-8 border-t border-line pt-6">
              <p className="type-meta text-muted-foreground">Step 3</p>
              <h3 className="type-h3 mt-3 text-paper">Download</h3>
              {/* Each click is counted anonymously by file, platform and coarse
                  device type. Country is derived on the server. The call is
                  fire and forget, so it never blocks the download. */}
              <div className="mt-6 flex flex-col gap-4">
                <a
                  href={freeGuide.pdfUrl}
                  download
                  className="btn-primary w-full"
                  onClick={() => recordAiDownload('free-guide-pdf', source)}
                >
                  Download the PDF guide
                </a>
                <a
                  href={freeGuide.promptsUrl}
                  download
                  className="btn-secondary w-full"
                  onClick={() => recordAiDownload('free-guide-prompts', source)}
                >
                  Download the prompts file
                </a>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-8 min-w-0">
              <div className="border-t border-line py-6">
                <p className="type-meta text-muted-foreground">Step 1</p>
                <h3 className="type-h3 mt-3 text-paper">
                  Follow @{platform.handle} on {platform.name}
                </h3>
                <div className="mt-5 flex flex-wrap items-center gap-4">
                  {/* Honour system: clicking is all we can observe on either platform. */}
                  <a
                    href={platform.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                    onClick={() => setFollowed(true)}
                  >
                    {platform.followLabel}
                  </a>
                  <span
                    role="status"
                    className="inline-flex items-center gap-2 text-sm text-paper"
                  >
                    {followed && (
                      <>
                        <Check size={16} aria-hidden="true" />
                        Done
                      </>
                    )}
                  </span>
                </div>
              </div>

              <div className="border-t border-line py-6">
                <p className="type-meta text-muted-foreground">Step 2</p>
                <h3 className="type-h3 mt-3 text-paper">
                  <label htmlFor="ai-post-link">Paste the link to the post that brought you here</label>
                </h3>
                <p id="ai-post-link-help" className="mt-3 text-sm text-muted-foreground">
                  {platform.helper}
                </p>
                <input
                  id="ai-post-link"
                  type="url"
                  inputMode="url"
                  autoComplete="off"
                  value={link}
                  onChange={(event) => {
                    setLink(event.target.value);
                    if (error) setError('');
                  }}
                  placeholder={platform.placeholder}
                  aria-describedby={error ? 'ai-post-link-help ai-post-link-error' : 'ai-post-link-help'}
                  aria-invalid={error ? true : undefined}
                  className="mt-5 w-full min-w-0 text-ellipsis rounded-md border border-line bg-surface px-4 py-3 text-base text-paper placeholder:text-muted-foreground/70 transition-colors duration-200 hover:border-[#3a3a3a] focus:border-paper focus:outline-none"
                />
                {error && (
                  <p id="ai-post-link-error" role="alert" className="mt-3 text-sm text-destructive break-words">
                    {error}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={!canSubmit}
                className="btn-primary w-full disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-signal"
              >
                Unlock the free guide
              </button>
            </form>
          )}

          <p className="mt-8 border-t border-line pt-6 text-sm text-muted-foreground">
            <button
              type="button"
              onClick={handleReset}
              className="underline underline-offset-4 transition-colors duration-200 hover:text-paper"
            >
              Not you? Start again
            </button>
          </p>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default Ai;
