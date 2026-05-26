'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

interface Category {
  name: string;
  color: string;
}

interface BusinessCard {
  id: number;
  name: string;
  title: string | null;
  company: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  categories: Category | null;
}

export default function HomePage() {
  const [cards, setCards] = useState<BusinessCard[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCards = async () => {
    const { data, error } = await supabase
      .from('cards')
      .select(`
        id,
        name,
        title,
        company,
        phone,
        email,
        website,
        categories ( name, color )
      `)
      .order('name', { ascending: true });

    if (error) {
      console.error(error);
    } else {
      setCards(data as unknown as BusinessCard[]);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchCards();

    const channel = supabase
      .channel('cards-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'cards',
        },
        () => {
          fetchCards();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-lg font-semibold text-slate-600">
          Loading Business Cards...
        </p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-bold text-slate-800">
            My Business Cards
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Select a card to view details
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cards.map((card) => {
            const avatarUrl = `https://api.dicebear.com/7.x/personas/svg?seed=${encodeURIComponent(
              card.name
            )}`;

            return (
              <div
                key={card.id}
                className="rounded-xl bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={avatarUrl}
                    alt={card.name}
                    className="h-6 w-6 rounded-full border"
                  />

                  <div className="overflow-hidden">
                    <h2 className="truncate text-base font-bold text-slate-800">
                      {card.name}
                    </h2>

                    <p className="truncate text-xs text-slate-500">
                      {card.title || 'Professional'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-1 text-xs text-slate-600">
                  {card.company && (
                    <p className="truncate">
                      <span className="font-semibold">Company:</span>{' '}
                      {card.company}
                    </p>
                  )}

                  {card.email && (
                    <p className="truncate">
                      <span className="font-semibold">Email:</span>{' '}
                      {card.email}
                    </p>
                  )}

                  {card.phone && (
                    <p className="truncate">
                      <span className="font-semibold">Phone:</span>{' '}
                      {card.phone}
                    </p>
                  )}

                  {card.website && (
                    <p className="truncate">
                      <span className="font-semibold">Website:</span>{' '}
                      <a
                        href={`https://${card.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        {card.website}
                      </a>
                    </p>
                  )}
                </div>

                {card.categories && (
                  <div className="mt-4 border-t pt-3">
                    <span
                      className={`rounded-md px-2 py-1 text-[10px] font-semibold ${card.categories.color}`}
                    >
                      {card.categories.name}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}