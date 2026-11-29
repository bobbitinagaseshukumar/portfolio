import { queryPg } from '../database/client';
import { ValidationError, NotFoundError } from '../utils/errors';
import { auditService } from '../auth/auditService';

export interface SectionRecord {
  id: string;
  sectionKey: string;
  name: string;
  displayTitle: string;
  subtitle?: string | null;
  description?: string | null;
  isEnabled: boolean;
  isSystem: boolean;
  layoutVariant: string;
  backgroundType: string;
  alignment: string;
  paddingY: string;
  settings: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export const sectionsService = {
  mapRow(r: any): SectionRecord {
    return {
      id: r.id,
      sectionKey: r.section_key,
      name: r.name,
      displayTitle: r.display_title || r.name,
      subtitle: r.subtitle || null,
      description: r.description || null,
      isEnabled: Boolean(r.is_enabled),
      isSystem: Boolean(r.is_system),
      layoutVariant: r.layout_variant || 'default',
      backgroundType: r.background_type || 'white',
      alignment: r.alignment || 'center',
      paddingY: r.padding_y || '96px',
      settings: typeof r.settings === 'string' ? JSON.parse(r.settings) : (r.settings || {}),
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  },

  async getPublicSections(): Promise<SectionRecord[]> {
    const res = await queryPg(`
      SELECT s.*, 
             COALESCE(sc.layout_variant, 'default') as layout_variant,
             COALESCE(sc.background_type, 'white') as background_type,
             COALESCE(sc.alignment, 'center') as alignment,
             COALESCE(sc.padding_y, '96px') as padding_y,
             COALESCE(sc.settings, '{}'::jsonb) as settings
      FROM public.sections s
      LEFT JOIN public.section_configurations sc ON sc.section_id = s.id
      WHERE s.is_enabled = true
      ORDER BY COALESCE((sc.settings->>'displayOrder')::int, 99) ASC, s.created_at ASC
    `);

    if (!res || res.rows.length === 0) return [];
    return res.rows.map((r: any) => this.mapRow(r));
  },

  async getAllSections(): Promise<SectionRecord[]> {
    const res = await queryPg(`
      SELECT s.*, 
             COALESCE(sc.layout_variant, 'default') as layout_variant,
             COALESCE(sc.background_type, 'white') as background_type,
             COALESCE(sc.alignment, 'center') as alignment,
             COALESCE(sc.padding_y, '96px') as padding_y,
             COALESCE(sc.settings, '{}'::jsonb) as settings
      FROM public.sections s
      LEFT JOIN public.section_configurations sc ON sc.section_id = s.id
      ORDER BY COALESCE((sc.settings->>'displayOrder')::int, 99) ASC, s.created_at ASC
    `);

    if (!res || res.rows.length === 0) return [];
    return res.rows.map((r: any) => this.mapRow(r));
  },

  async createSection(data: {
    sectionKey: string;
    name: string;
    displayTitle?: string;
    subtitle?: string;
    description?: string;
    isEnabled?: boolean;
    layoutVariant?: string;
    backgroundType?: string;
    alignment?: string;
    paddingY?: string;
    settings?: Record<string, any>;
  }): Promise<SectionRecord> {
    if (!data.name) {
      throw new ValidationError('Section name is required.');
    }

    const key = (data.sectionKey || data.name).toLowerCase().replace(/[^a-z0-9_]+/g, '_');

    const secRes = await queryPg(
      `INSERT INTO public.sections (section_key, name, display_title, subtitle, description, is_enabled, is_system)
       VALUES ($1, $2, $3, $4, $5, $6, false)
       RETURNING *`,
      [
        key,
        data.name.trim(),
        data.displayTitle?.trim() || data.name.trim(),
        data.subtitle?.trim() || null,
        data.description?.trim() || null,
        data.isEnabled ?? true,
      ]
    );

    const s = secRes!.rows[0];

    const confRes = await queryPg(
      `INSERT INTO public.section_configurations (section_id, layout_variant, background_type, alignment, padding_y, settings)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        s.id,
        data.layoutVariant || 'default',
        data.backgroundType || 'white',
        data.alignment || 'center',
        data.paddingY || '96px',
        JSON.stringify(data.settings || { displayOrder: 10 }),
      ]
    );

    await auditService.log({
      action: 'SECTION_CREATED',
      resourceType: 'sections',
      details: { sectionKey: key, name: data.name },
    });

    return this.mapRow({ ...confRes!.rows[0], ...s, id: s.id });
  },

  async updateSection(id: string, data: Partial<SectionRecord>): Promise<SectionRecord> {
    const sRes = await queryPg(
      `UPDATE public.sections
       SET name = COALESCE($1, name),
           display_title = COALESCE($2, display_title),
           subtitle = COALESCE($3, subtitle),
           description = COALESCE($4, description),
           is_enabled = COALESCE($5, is_enabled),
           updated_at = NOW()
       WHERE id = $6
       RETURNING *`,
      [
        data.name || null,
        data.displayTitle || null,
        data.subtitle !== undefined ? data.subtitle : null,
        data.description !== undefined ? data.description : null,
        data.isEnabled !== undefined ? data.isEnabled : null,
        id,
      ]
    );

    if (!sRes || sRes.rows.length === 0) {
      throw new NotFoundError('Section not found.');
    }

    const s = sRes.rows[0];

    // Update or insert configuration
    let scRes = await queryPg(
      `UPDATE public.section_configurations
       SET layout_variant = COALESCE($1, layout_variant),
           background_type = COALESCE($2, background_type),
           alignment = COALESCE($3, alignment),
           padding_y = COALESCE($4, padding_y),
           settings = COALESCE($5, settings),
           updated_at = NOW()
       WHERE section_id = $6
       RETURNING *`,
      [
        data.layoutVariant || null,
        data.backgroundType || null,
        data.alignment || null,
        data.paddingY || null,
        data.settings ? JSON.stringify(data.settings) : null,
        id,
      ]
    );

    if (!scRes || scRes.rows.length === 0) {
      scRes = await queryPg(
        `INSERT INTO public.section_configurations (section_id, layout_variant, background_type, alignment, padding_y, settings)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          id,
          data.layoutVariant || 'default',
          data.backgroundType || 'white',
          data.alignment || 'center',
          data.paddingY || '96px',
          JSON.stringify(data.settings || {}),
        ]
      );
    }

    return this.mapRow({ ...scRes!.rows[0], ...s, id: s.id });
  },

  async deleteSection(id: string): Promise<void> {
    const check = await queryPg('SELECT is_system, name FROM public.sections WHERE id = $1', [id]);
    if (!check || check.rows.length === 0) {
      throw new NotFoundError('Section not found.');
    }
    if (check.rows[0].is_system) {
      throw new ValidationError('Core system sections cannot be deleted. You can disable visibility instead.');
    }

    await queryPg('DELETE FROM public.section_configurations WHERE section_id = $1', [id]);
    await queryPg('DELETE FROM public.sections WHERE id = $1', [id]);

    await auditService.log({
      action: 'SECTION_DELETED',
      resourceType: 'sections',
      details: { id, name: check.rows[0].name },
    });
  },

  async toggleEnabled(id: string, isEnabled: boolean): Promise<SectionRecord> {
    return this.updateSection(id, { isEnabled });
  },
};
