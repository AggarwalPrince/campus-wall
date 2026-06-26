'use client'
import { useState, useEffect } from 'react'
import { Plus, X } from 'lucide-react'
import { supabase } from '../lib/supabase' // Bringing in the digital mailman!

export default function Home() {
  const [activeRoom, setActiveRoom] = useState('Main Quad')
  const [isComposing, setIsComposing] = useState(false)
  const [postText, setPostText] = useState('')
  
  // This new state holds the REAL posts from your database
  const [posts, setPosts] = useState<any[]>([]) 
  
  const rooms = ['Main Quad', 'CS & Tech', 'Hostel Confessions', 'Study']

  // 1. READ FROM DATABASE: This checks the filing cabinet every time you switch rooms
  useEffect(() => {
    const fetchPosts = async () => {
      const { data } = await supabase
        .from('posts')
        .select('*')
        .eq('space_id', activeRoom)
        .order('created_at', { ascending: false })
      
      if (data) {
        setPosts(data)
      }
    }
    fetchPosts()
  }, [activeRoom]) // The bracket here means: "Run this whenever activeRoom changes"

  // 2. WRITE TO DATABASE: This sends the envelope to Supabase
  const handleDrop = async () => {
    if (postText.trim() === '') return // Don't send empty posts

    const { error } = await supabase
      .from('posts')
      .insert([
        { content: postText, space_id: activeRoom }
      ])

    if (!error) {
      setPostText('') // Clear the text box
      setIsComposing(false) // Close the popup
      
      // Refresh the feed to show the new post instantly!
      const { data } = await supabase
        .from('posts')
        .select('*')
        .eq('space_id', activeRoom)
        .order('created_at', { ascending: false })
      
      if (data) setPosts(data)
    } else {
      alert("Something went wrong connecting to the database.")
    }
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white font-sans pb-24 relative">
      
      <header className="pt-8 pb-4 px-4 border-b border-gray-900 sticky top-0 bg-[#0a0a0a]/90 backdrop-blur-sm z-10">
        <h1 className="text-2xl font-extrabold tracking-tight">CampusWall</h1>
      </header>

      <nav className="flex overflow-x-auto p-4 gap-3 no-scrollbar border-b border-gray-900 sticky top-[68px] bg-[#0a0a0a]/90 backdrop-blur-sm z-10">
        {rooms.map((room) => (
          <button
            key={room}
            onClick={() => setActiveRoom(room)}
            className={`px-5 py-2 rounded-full whitespace-nowrap text-sm font-semibold transition-all duration-200 ${
              activeRoom === room
                ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]'
                : 'bg-gray-900 text-gray-400 hover:bg-gray-800'
            }`}
          >
            {room}
          </button>
        ))}
      </nav>

      <div className="p-4 space-y-4 mt-2 max-w-2xl mx-auto">
        {posts.length === 0 ? (
          <p className="text-gray-500 text-center mt-10">It is quiet in here... drop a whisper.</p>
        ) : (
          posts.map((post) => (
            <div key={post.id} className="bg-[#151515] border border-gray-800 rounded-2xl p-5 shadow-lg animate-in fade-in duration-300">
              <p className="text-gray-200 text-lg leading-relaxed">{post.content}</p>
              <div className="flex justify-end mt-4">
                <span className="text-xs text-gray-500 font-medium">
                  {new Date(post.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      <button 
        onClick={() => setIsComposing(true)}
        className="fixed bottom-6 right-6 w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.6)] hover:bg-blue-500 transition-all active:scale-95 z-40"
      >
        <Plus size={32} color="white" />
      </button>

      {isComposing && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex flex-col justify-end sm:justify-center px-4 pb-4 sm:p-4 transition-all">
          <div className="bg-[#1a1a1a] border border-gray-800 w-full max-w-lg mx-auto rounded-3xl p-5 shadow-2xl relative animate-in slide-in-from-bottom-10 sm:zoom-in-95">
            
            <button 
              onClick={() => setIsComposing(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-white"
            >
              <X size={24} />
            </button>

            <h2 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wider">
              Dropping in: <span className="text-blue-400">{activeRoom}</span>
            </h2>

            <textarea 
              autoFocus
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              placeholder="What's happening?"
              maxLength={280}
              className="w-full bg-transparent text-white text-xl resize-none outline-none placeholder-gray-600 min-h-[120px]"
            />

            <div className="flex justify-between items-center mt-4 border-t border-gray-800 pt-4">
              <span className="text-sm text-gray-500 font-medium">
                {280 - postText.length}
              </span>
              <button 
                onClick={handleDrop}
                className="bg-white text-black px-6 py-2 rounded-full font-bold hover:bg-gray-200 transition-colors"
              >
                Drop
              </button>
            </div>
          </div>
        </div>
      )}

    </main>
  )
}