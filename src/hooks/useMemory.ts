import { useState, useEffect } from 'react';

interface Memory {
  id: string;
  fact: string;
  timestamp: number;
}

export const useMemory = () => {
  const [memories, setMemories] = useState<Memory[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('aether_memories');
    if (saved) {
      setMemories(JSON.parse(saved));
    }
  }, []);

  const addMemory = (fact: string) => {
    const newMemory: Memory = {
      id: Math.random().toString(36).substr(2, 9),
      fact,
      timestamp: Date.now(),
    };
    const updated = [...memories, newMemory];
    setMemories(updated);
    localStorage.setItem('aether_memories', JSON.stringify(updated));
  };

  return { memories, addMemory };
};
