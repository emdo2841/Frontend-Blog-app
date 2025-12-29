import type { JSX } from 'react/jsx-runtime';

export default function HomeCard(): JSX.Element {
    // 1. The Video ID from your URL (v=naNcmnKskUE)
  const videoId = "naNcmnKskUE";

  // 2. Construct the Embed URL
  // rel=0: Don't show related videos from other channels
  // autoplay=1: Play automatically
  // mute=1: REQUIRED for autoplay to work on most modern browsers
  const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&rel=0`;
    return (
        <section className='flex items-center gap-4 h-75 w-full px-18'>
            <div className="bg-emerald-600 border-0 rounded-4xl h-75 w-[70%] overflow-hidden relative shadow-lg">
        <iframe
          className="w-full h-full object-cover"
          src={embedUrl}
          title="YouTube video player"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        ></iframe>
      </div>
            <div className='h-75 w-[30%] flex flex-col gap-4'>
                <div className='bg-amber-800 h-[50%] border rounded-2xl'>jelrlvn</div>
                <div className='bg-amber-400 h-[50%] border rounded-2xl'>eqfljf</div>
            </div>
        </section>
    )
}