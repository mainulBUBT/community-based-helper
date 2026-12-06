-- দোকানের ছোট শাখা/অফিস ঠিকানা; area stays the searchable neighborhood/market field
alter table sellers add column if not exists address text;
