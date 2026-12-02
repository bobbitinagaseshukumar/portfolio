import { Request, Response } from 'express';
import { sendSuccess, sendError } from '../utils/response';
import { appearanceService } from '../services/appearanceService';

export const appearanceController = {
  // Fonts
  getFonts: async (req: Request, res: Response): Promise<void> => {
    try {
      const { search, category } = req.query;
      const fonts = await appearanceService.getFontLibrary(
        search ? String(search) : undefined,
        category ? String(category) : undefined
      );
      sendSuccess(res, fonts, 'Font library loaded successfully');
    } catch (err: any) {
      sendError(res, err.message, 'LOAD_FONTS_FAILED', 500);
    }
  },

  addFont: async (req: Request, res: Response): Promise<void> => {
    try {
      const font = await appearanceService.addFont(req.body);
      sendSuccess(res, font, 'Font added to library successfully', 201);
    } catch (err: any) {
      sendError(res, err.message, 'ADD_FONT_FAILED', 400);
    }
  },

  deleteFont: async (req: Request, res: Response): Promise<void> => {
    try {
      await appearanceService.deleteFont(req.params.id);
      sendSuccess(res, null, 'Font removed from library');
    } catch (err: any) {
      sendError(res, err.message, 'DELETE_FONT_FAILED', 400);
    }
  },

  // Typography Settings
  getTypography: async (req: Request, res: Response): Promise<void> => {
    try {
      const mode = req.query.mode === 'draft' ? 'draft' : 'published';
      const typography = await appearanceService.getTypographySettings(mode);
      sendSuccess(res, typography, 'Typography settings retrieved');
    } catch (err: any) {
      sendError(res, err.message, 'GET_TYPOGRAPHY_FAILED', 500);
    }
  },

  updateTypography: async (req: Request, res: Response): Promise<void> => {
    try {
      const publishParam = req.body?.publish !== undefined ? req.body.publish : req.query.publish;
      const shouldPublish = publishParam === undefined ? true : (publishParam === true || publishParam === 'true');
      const adminEmail = (req as any).user?.email || 'admin@portfolio.local';
      const updated = await appearanceService.updateTypographySettings(
        req.body,
        shouldPublish,
        adminEmail
      );
      sendSuccess(
        res,
        updated,
        shouldPublish ? 'Typography settings published live' : 'Typography draft saved cleanly'
      );
    } catch (err: any) {
      sendError(res, err.message, 'UPDATE_TYPOGRAPHY_FAILED', 400);
    }
  },

  uploadCustomFont: async (req: Request, res: Response): Promise<void> => {
    try {
      const adminId = (req as any).user?.id || null;
      const font = await appearanceService.uploadCustomFont({
        ...req.body,
        adminId,
      });
      sendSuccess(res, font, 'Custom font uploaded and registered in library', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Custom font upload failed', 'UPLOAD_FONT_FAILED', 400);
    }
  },

  // Color Settings
  getColors: async (_req: Request, res: Response): Promise<void> => {
    try {
      const colors = await appearanceService.getColorSettings();
      sendSuccess(res, colors, 'Website color settings retrieved');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to load website color settings', 'GET_COLORS_FAILED', 500);
    }
  },

  updateColors: async (req: Request, res: Response): Promise<void> => {
    try {
      const adminEmail = (req as any).user?.email || 'admin@portfolio.local';
      const colorsPayload = req.body?.colors || req.body || {};
      const shouldPublish = Boolean(req.body?.publish === true || req.query?.publish === 'true');
      const updated = await appearanceService.updateColorSettings(colorsPayload, shouldPublish, adminEmail);
      sendSuccess(
        res,
        updated,
        shouldPublish ? 'Website colors published live' : 'Website color draft saved'
      );
    } catch (err: any) {
      sendError(res, err.message || 'Failed to save color settings', 'UPDATE_COLORS_FAILED', 400);
    }
  },

  applyThemeDraft: async (req: Request, res: Response): Promise<void> => {
    try {
      const theme = await appearanceService.applyThemeDraft(req.params.id);
      sendSuccess(res, theme, `Applied "${theme.name}" to draft colors cleanly (live site unchanged)`);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to apply theme draft', 'APPLY_THEME_FAILED', 400);
    }
  },

  // AI Typography Generator
  generateAiTypography: async (req: Request, res: Response): Promise<void> => {
    try {
      const { prompt } = req.body;
      const result = await appearanceService.generateAiTypography(prompt);
      sendSuccess(res, result, 'AI Typography configuration generated successfully');
    } catch (err: any) {
      sendError(res, err.message, 'AI_TYPOGRAPHY_FAILED', 400);
    }
  },

  getPresets: async (_req: Request, res: Response): Promise<void> => {
    try {
      const presets = await appearanceService.getFontPresets();
      sendSuccess(res, presets, 'Typography presets loaded');
    } catch (err: any) {
      sendError(res, err.message, 'LOAD_PRESETS_FAILED', 500);
    }
  },

  savePreset: async (req: Request, res: Response): Promise<void> => {
    try {
      const saved = await appearanceService.saveFontPreset(req.body);
      sendSuccess(res, saved, 'Typography preset saved successfully', 201);
    } catch (err: any) {
      sendError(res, err.message, 'SAVE_PRESET_FAILED', 400);
    }
  },

  // Themes
  getThemes: async (_req: Request, res: Response): Promise<void> => {
    try {
      const themes = await appearanceService.getThemes();
      sendSuccess(res, themes, 'Theme library retrieved');
    } catch (err: any) {
      sendError(res, err.message, 'GET_THEMES_FAILED', 500);
    }
  },

  getActiveTheme: async (_req: Request, res: Response): Promise<void> => {
    try {
      const active = await appearanceService.getActiveTheme();
      sendSuccess(res, active, 'Active website theme retrieved');
    } catch (err: any) {
      sendError(res, err.message, 'GET_ACTIVE_THEME_FAILED', 500);
    }
  },

  createTheme: async (req: Request, res: Response): Promise<void> => {
    try {
      const created = await appearanceService.createTheme(req.body);
      sendSuccess(res, created, 'New theme created successfully', 201);
    } catch (err: any) {
      sendError(res, err.message, 'CREATE_THEME_FAILED', 400);
    }
  },

  updateTheme: async (req: Request, res: Response): Promise<void> => {
    try {
      const updated = await appearanceService.updateTheme(req.params.id, req.body);
      sendSuccess(res, updated, 'Theme updated successfully');
    } catch (err: any) {
      sendError(res, err.message, 'UPDATE_THEME_FAILED', 400);
    }
  },

  duplicateTheme: async (req: Request, res: Response): Promise<void> => {
    try {
      const copy = await appearanceService.duplicateTheme(req.params.id, req.body?.name);
      sendSuccess(res, copy, 'Theme duplicated successfully', 201);
    } catch (err: any) {
      sendError(res, err.message, 'DUPLICATE_THEME_FAILED', 400);
    }
  },

  publishTheme: async (req: Request, res: Response): Promise<void> => {
    try {
      const adminEmail = (req as any).user?.email || 'admin@portfolio.local';
      const published = await appearanceService.publishTheme(req.params.id, adminEmail);
      sendSuccess(res, published, 'Theme published live successfully');
    } catch (err: any) {
      sendError(res, err.message, 'PUBLISH_THEME_FAILED', 400);
    }
  },

  getThemeHistory: async (req: Request, res: Response): Promise<void> => {
    try {
      const history = await appearanceService.getThemeHistory(req.params.id);
      sendSuccess(res, history, 'Theme version history retrieved');
    } catch (err: any) {
      sendError(res, err.message, 'GET_THEME_HISTORY_FAILED', 500);
    }
  },

  rollbackTheme: async (req: Request, res: Response): Promise<void> => {
    try {
      const adminEmail = (req as any).user?.email || 'admin@portfolio.local';
      const rolledBack = await appearanceService.rollbackTheme(req.params.historyId, adminEmail);
      sendSuccess(res, rolledBack, 'Theme rolled back successfully');
    } catch (err: any) {
      sendError(res, err.message, 'ROLLBACK_THEME_FAILED', 400);
    }
  },

  deleteTheme: async (req: Request, res: Response): Promise<void> => {
    try {
      await appearanceService.deleteTheme(req.params.id);
      sendSuccess(res, null, 'Theme deleted successfully');
    } catch (err: any) {
      sendError(res, err.message, 'DELETE_THEME_FAILED', 400);
    }
  },
};
