import { internalMutation } from './_generated/server'

const colors = {
  sand: { name: 'Sand', hex: '#CDBFA6' },
  olive: { name: 'Olive', hex: '#6B6B4A' },
  ink: { name: 'Ink', hex: '#22252B' },
  cream: { name: 'Cream', hex: '#EFE7D6' },
  indigo: { name: 'Indigo', hex: '#2F3F66' },
  camel: { name: 'Camel', hex: '#B58B5A' },
  white: { name: 'White', hex: '#F7F5F0' },
  sky: { name: 'Sky', hex: '#A9C3DA' },
}
const clothing = ['XS', 'S', 'M', 'L', 'XL']

const products = [
  [
    'linen-overshirt',
    'Linen overshirt',
    'men',
    890000,
    'A relaxed overshirt in washed European linen. Cut straight, with a boxy shoulder and two chest pockets.',
    '100% European linen. Machine wash cold.',
    [colors.sand, colors.olive, colors.ink],
    clothing,
  ],
  [
    'wool-overcoat',
    'Wool overcoat',
    'women',
    3200000,
    'A long overcoat in dense Italian wool. Single breasted with a clean, quiet collar.',
    '90% wool, 10% cashmere. Dry clean only.',
    [colors.camel, colors.ink],
    clothing,
  ],
  [
    'raw-denim-jacket',
    'Raw denim jacket',
    'men',
    1450000,
    'A trucker jacket in 13oz Japanese selvedge denim that fades with wear.',
    '100% cotton selvedge denim. Wash rarely, cold.',
    [colors.indigo],
    clothing,
  ],
  [
    'heavy-cotton-tee',
    'Heavy cotton tee',
    'men',
    340000,
    'A 280gsm tee with a close neck and a straight hem. Holds its shape wash after wash.',
    '100% organic cotton. Machine wash cold.',
    [colors.white, colors.ink],
    clothing,
  ],
  [
    'merino-knit',
    'Merino knit',
    'women',
    1150000,
    'A fine-gauge crew neck in extra-fine merino. Soft on skin, warm without bulk.',
    '100% merino wool. Hand wash.',
    [colors.cream, colors.camel],
    clothing,
  ],
  [
    'pleated-trousers',
    'Pleated trousers',
    'men',
    980000,
    'Wide pleated trousers with a high rise and a long, easy leg.',
    '70% cotton, 30% linen. Machine wash cold.',
    [colors.olive, colors.sand],
    clothing,
  ],
  [
    'poplin-shirt-dress',
    'Poplin shirt dress',
    'women',
    1290000,
    'A midi shirt dress in crisp cotton poplin with a removable belt.',
    '100% cotton poplin. Machine wash cold.',
    [colors.sky, colors.white],
    clothing,
  ],
  [
    'canvas-tote',
    'Canvas tote',
    'women',
    420000,
    'A roomy tote in heavy natural canvas with a reinforced base.',
    '100% cotton canvas. Spot clean.',
    [colors.sand],
    ['One size'],
  ],
] as const

export const run = internalMutation({
  args: {},
  handler: async (ctx) => {
    let added = 0
    for (const [
      slug,
      name,
      category,
      price,
      description,
      details,
      c,
      sizes,
    ] of products) {
      const existing = await ctx.db
        .query('products')
        .withIndex('by_slug', (q) => q.eq('slug', slug))
        .unique()
      if (existing) {
        await ctx.db.patch('products', existing._id, {
          image: `/images/${slug}.jpg`,
        })
        continue
      }
      await ctx.db.insert('products', {
        slug,
        name,
        category,
        price,
        description,
        details,
        colors: c.map((x) => ({ ...x })),
        sizes: [...sizes],
        image: `/images/${slug}.jpg`,
      })
      added++
    }
    return added
  },
})
