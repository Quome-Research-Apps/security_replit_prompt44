import { createContext, useContext, useState, useRef, useCallback, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { SongWithDetails, UserProfile } from "@shared/schema";

interface PlayerState {
  currentSong: SongWithDetails | null;
  queue: SongWithDetails[];
  queueIndex: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isShuffled: boolean;
  repeatMode: "off" | "all" | "one";
  isAdPlaying: boolean;
  songsUntilAd: number;
}

interface PlayerContextType extends PlayerState {
  playSong: (song: SongWithDetails, queue?: SongWithDetails[]) => void;
  playQueue: (queue: SongWithDetails[], startIndex?: number) => void;
  togglePlay: () => void;
  nextSong: () => void;
  prevSong: () => void;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  addToQueue: (song: SongWithDetails) => void;
  profile: UserProfile | null;
  canSkip: boolean;
  isPremium: boolean;
  skipsRemaining: number;
}

const PlayerContext = createContext<PlayerContextType | null>(null);

const AD_INTERVAL = 4;

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [state, setState] = useState<PlayerState>({
    currentSong: null,
    queue: [],
    queueIndex: 0,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 0.7,
    isMuted: false,
    isShuffled: false,
    repeatMode: "off",
    isAdPlaying: false,
    songsUntilAd: AD_INTERVAL,
  });

  const { data: profile } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
    retry: false,
    staleTime: 30000,
  });

  const [localSkipsRemaining, setLocalSkipsRemaining] = useState<number | null>(null);
  
  const skipMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/profile/skip");
      return response.json();
    },
    onSuccess: (data) => {
      if (data.skipsRemaining !== undefined) {
        setLocalSkipsRemaining(data.skipsRemaining);
      }
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
    },
  });
  
  useEffect(() => {
    if (profile?.skipsRemaining !== undefined) {
      setLocalSkipsRemaining(profile.skipsRemaining);
    }
  }, [profile?.skipsRemaining]);

  const isPremium = profile?.isPremium ?? false;
  const skipsRemaining = localSkipsRemaining ?? profile?.skipsRemaining ?? 6;
  const canSkip = isPremium || skipsRemaining > 0;

  useEffect(() => {
    audioRef.current = new Audio();
    audioRef.current.volume = state.volume;

    const audio = audioRef.current;

    audio.addEventListener("timeupdate", () => {
      setState((prev) => ({ ...prev, currentTime: audio.currentTime }));
    });

    audio.addEventListener("loadedmetadata", () => {
      setState((prev) => ({ ...prev, duration: audio.duration }));
    });

    audio.addEventListener("ended", () => {
      handleSongEnd();
    });

    return () => {
      audio.pause();
      audio.src = "";
    };
  }, []);

  const playAd = useCallback(() => {
    setState(prev => ({ ...prev, isAdPlaying: true }));
    
    setTimeout(() => {
      setState(prev => ({ 
        ...prev, 
        isAdPlaying: false, 
        songsUntilAd: AD_INTERVAL 
      }));
      
      if (audioRef.current && state.currentSong?.audioUrl) {
        audioRef.current.play();
      }
    }, 3000);
  }, [state.currentSong]);

  const handleSongEnd = useCallback(() => {
    setState((prev) => {
      if (prev.repeatMode === "one") {
        if (audioRef.current) {
          audioRef.current.currentTime = 0;
          audioRef.current.play();
        }
        return prev;
      }

      const shouldPlayAd = !isPremium && prev.songsUntilAd <= 1;
      
      const nextIndex = prev.queueIndex + 1;
      if (nextIndex >= prev.queue.length) {
        if (prev.repeatMode === "all" && prev.queue.length > 0) {
          const nextSong = prev.queue[0];
          if (audioRef.current && nextSong.audioUrl) {
            audioRef.current.src = nextSong.audioUrl;
            if (!shouldPlayAd) {
              audioRef.current.play();
            }
          }
          
          if (shouldPlayAd) {
            setTimeout(() => playAd(), 100);
          }
          
          return { 
            ...prev, 
            currentSong: nextSong, 
            queueIndex: 0,
            songsUntilAd: shouldPlayAd ? prev.songsUntilAd : prev.songsUntilAd - 1
          };
        }
        return { ...prev, isPlaying: false };
      }

      const nextSong = prev.queue[nextIndex];
      if (audioRef.current && nextSong.audioUrl) {
        audioRef.current.src = nextSong.audioUrl;
        if (!shouldPlayAd) {
          audioRef.current.play();
        }
      }
      
      if (shouldPlayAd) {
        setTimeout(() => playAd(), 100);
      }
      
      return { 
        ...prev, 
        currentSong: nextSong, 
        queueIndex: nextIndex,
        songsUntilAd: shouldPlayAd ? prev.songsUntilAd : prev.songsUntilAd - 1
      };
    });
  }, [isPremium, playAd]);

  const playSong = useCallback((song: SongWithDetails, queue?: SongWithDetails[]) => {
    const newQueue = queue || [song];
    const index = queue ? queue.findIndex((s) => s.id === song.id) : 0;

    if (audioRef.current) {
      if (song.audioUrl) {
        audioRef.current.src = song.audioUrl;
        audioRef.current.play();
      }
    }

    setState((prev) => ({
      ...prev,
      currentSong: song,
      queue: newQueue,
      queueIndex: index >= 0 ? index : 0,
      isPlaying: true,
      isAdPlaying: false,
    }));
  }, []);

  const playQueue = useCallback((queue: SongWithDetails[], startIndex = 0) => {
    if (queue.length === 0) return;
    const song = queue[startIndex];

    if (audioRef.current && song.audioUrl) {
      audioRef.current.src = song.audioUrl;
      audioRef.current.play();
    }

    setState((prev) => ({
      ...prev,
      currentSong: song,
      queue,
      queueIndex: startIndex,
      isPlaying: true,
      isAdPlaying: false,
    }));
  }, []);

  const togglePlay = useCallback(() => {
    if (!audioRef.current || !state.currentSong || state.isAdPlaying) return;

    if (state.isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }

    setState((prev) => ({ ...prev, isPlaying: !prev.isPlaying }));
  }, [state.isPlaying, state.currentSong, state.isAdPlaying]);

  const nextSong = useCallback(() => {
    if (state.isAdPlaying) return;
    
    if (!canSkip) {
      return;
    }
    
    if (!isPremium) {
      skipMutation.mutate();
    }
    
    setState((prev) => {
      const shouldPlayAd = !isPremium && prev.songsUntilAd <= 1;
      const nextIndex = prev.queueIndex + 1;
      
      if (nextIndex >= prev.queue.length) {
        if (prev.repeatMode === "all" && prev.queue.length > 0) {
          const nextS = prev.queue[0];
          if (audioRef.current && nextS.audioUrl) {
            audioRef.current.src = nextS.audioUrl;
            if (!shouldPlayAd) {
              audioRef.current.play();
            }
          }
          
          if (shouldPlayAd) {
            setTimeout(() => playAd(), 100);
          }
          
          return { 
            ...prev, 
            currentSong: nextS, 
            queueIndex: 0, 
            isPlaying: true,
            songsUntilAd: shouldPlayAd ? prev.songsUntilAd : prev.songsUntilAd - 1
          };
        }
        return prev;
      }

      const nextS = prev.queue[nextIndex];
      if (audioRef.current && nextS.audioUrl) {
        audioRef.current.src = nextS.audioUrl;
        if (!shouldPlayAd) {
          audioRef.current.play();
        }
      }
      
      if (shouldPlayAd) {
        setTimeout(() => playAd(), 100);
      }
      
      return { 
        ...prev, 
        currentSong: nextS, 
        queueIndex: nextIndex, 
        isPlaying: true,
        songsUntilAd: shouldPlayAd ? prev.songsUntilAd : prev.songsUntilAd - 1
      };
    });
  }, [canSkip, isPremium, skipMutation, state.isAdPlaying, playAd]);

  const prevSong = useCallback(() => {
    if (state.isAdPlaying) return;
    
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }

    if (!canSkip) {
      return;
    }
    
    if (!isPremium) {
      skipMutation.mutate();
    }

    setState((prev) => {
      const prevIndex = prev.queueIndex - 1;
      if (prevIndex < 0) return prev;

      const prevS = prev.queue[prevIndex];
      if (audioRef.current && prevS.audioUrl) {
        audioRef.current.src = prevS.audioUrl;
        audioRef.current.play();
      }
      return { ...prev, currentSong: prevS, queueIndex: prevIndex, isPlaying: true };
    });
  }, [canSkip, isPremium, skipMutation, state.isAdPlaying]);

  const seek = useCallback((time: number) => {
    if (state.isAdPlaying) return;
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setState((prev) => ({ ...prev, currentTime: time }));
    }
  }, [state.isAdPlaying]);

  const setVolume = useCallback((volume: number) => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
    setState((prev) => ({ ...prev, volume, isMuted: volume === 0 }));
  }, []);

  const toggleMute = useCallback(() => {
    setState((prev) => {
      const newMuted = !prev.isMuted;
      if (audioRef.current) {
        audioRef.current.volume = newMuted ? 0 : prev.volume;
      }
      return { ...prev, isMuted: newMuted };
    });
  }, []);

  const toggleShuffle = useCallback(() => {
    setState((prev) => ({ ...prev, isShuffled: !prev.isShuffled }));
  }, []);

  const toggleRepeat = useCallback(() => {
    setState((prev) => {
      const modes: ("off" | "all" | "one")[] = ["off", "all", "one"];
      const currentIndex = modes.indexOf(prev.repeatMode);
      const nextMode = modes[(currentIndex + 1) % modes.length];
      return { ...prev, repeatMode: nextMode };
    });
  }, []);

  const addToQueue = useCallback((song: SongWithDetails) => {
    setState((prev) => ({
      ...prev,
      queue: [...prev.queue, song],
    }));
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        ...state,
        playSong,
        playQueue,
        togglePlay,
        nextSong,
        prevSong,
        seek,
        setVolume,
        toggleMute,
        toggleShuffle,
        toggleRepeat,
        addToQueue,
        profile: profile || null,
        canSkip,
        isPremium,
        skipsRemaining,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error("usePlayer must be used within a PlayerProvider");
  }
  return context;
}
