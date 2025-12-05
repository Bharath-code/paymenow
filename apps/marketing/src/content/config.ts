import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
    type: 'content',
    schema: z.object({
        title: z.string(),
        description: z.string(),
        publishDate: z.date(),
        updatedDate: z.date().optional(),
        author: z.string().default('PayMeNow Team'),
        category: z.enum(['getting-paid', 'templates', 'freelance-tips', 'tools']),
        tags: z.array(z.string()).optional(),
        image: z.string().optional(),
        featured: z.boolean().default(false),
    }),
});

export const collections = { blog };
