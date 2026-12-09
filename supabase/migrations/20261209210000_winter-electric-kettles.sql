update categories as winter
set collection_products = (
  select array_agg(slug order by first_ordinal)
  from (
    select slug, min(ordinality) as first_ordinal
    from unnest(
      coalesce(winter.collection_products, '{}'::text[]) ||
      array[
        'panasonic-nc-k301-1-7l-electric-kettle',
        'sharp-ex-jx17-w3-1-7l-electric-kettle',
        'philips-hd9303-1-2l-electric-kettle'
      ]::text[]
    ) with ordinality as existing_and_new(slug, ordinality)
    group by slug
  ) as deduplicated
)
where winter.slug = 'winter';
