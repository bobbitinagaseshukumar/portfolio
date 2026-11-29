import { Request, Response } from 'express';
import { sendSuccess, sendError } from '../utils/response';
import { sectionsService } from '../services/sectionsService';

export const sectionsController = {
  getPublicSections: async (_req: Request, res: Response): Promise<void> => {
    try {
      const sections = await sectionsService.getPublicSections();
      sendSuccess(res, sections, 'Public active sections retrieved');
    } catch (err: any) {
      sendError(res, err.message, 'GET_PUBLIC_SECTIONS_FAILED', 500);
    }
  },

  getAllSections: async (_req: Request, res: Response): Promise<void> => {
    try {
      const sections = await sectionsService.getAllSections();
      sendSuccess(res, sections, 'All portfolio sections retrieved for admin');
    } catch (err: any) {
      sendError(res, err.message, 'GET_ALL_SECTIONS_FAILED', 500);
    }
  },

  createSection: async (req: Request, res: Response): Promise<void> => {
    try {
      const section = await sectionsService.createSection(req.body);
      sendSuccess(res, section, 'Section created successfully', 201);
    } catch (err: any) {
      sendError(res, err.message, 'CREATE_SECTION_FAILED', 400);
    }
  },

  updateSection: async (req: Request, res: Response): Promise<void> => {
    try {
      const section = await sectionsService.updateSection(req.params.id, req.body);
      sendSuccess(res, section, 'Section updated successfully');
    } catch (err: any) {
      sendError(res, err.message, 'UPDATE_SECTION_FAILED', 400);
    }
  },

  toggleEnabled: async (req: Request, res: Response): Promise<void> => {
    try {
      const { isEnabled } = req.body;
      if (typeof isEnabled !== 'boolean') {
        sendError(res, 'isEnabled boolean required', 'VALIDATION_ERROR', 400);
        return;
      }
      const section = await sectionsService.toggleEnabled(req.params.id, isEnabled);
      sendSuccess(res, section, 'Section visibility toggled');
    } catch (err: any) {
      sendError(res, err.message, 'TOGGLE_SECTION_FAILED', 400);
    }
  },

  deleteSection: async (req: Request, res: Response): Promise<void> => {
    try {
      await sectionsService.deleteSection(req.params.id);
      sendSuccess(res, null, 'Section deleted successfully');
    } catch (err: any) {
      sendError(res, err.message, 'DELETE_SECTION_FAILED', 400);
    }
  },
};
