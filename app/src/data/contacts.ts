/** Draf form data kontak (nomor telepon + identitas) dan konversinya ke ContactInfo. */
import { cleanPhone, idNumberError, phoneError } from './format';
import type { ContactInfo, IdType } from './types';

export const MAX_PHONES = 5;

export type ContactDraft = {
  phones: string[];
  idType?: IdType;
  idNumber: string;
  idPhoto?: string;
};

export function draftFrom(info: ContactInfo | undefined): ContactDraft {
  return {
    phones: info?.phones.length ? [...info.phones] : [''],
    idType: info?.idType,
    idNumber: info?.idNumber ?? '',
    idPhoto: info?.idPhoto,
  };
}

/** null bila draf kosong sama sekali (tidak perlu disimpan). */
export function draftToInfo(d: ContactDraft): Omit<ContactInfo, 'updatedAt'> | null {
  const phones = [...new Set(d.phones.map(cleanPhone).filter((p) => p.replace(/\D/g, '').length > 0))];
  const idNumber = d.idNumber.trim() ? d.idNumber.replace(/\s+/g, d.idType === 'ktp' ? '' : ' ').trim() : undefined;
  if (!phones.length && !d.idType && !idNumber && !d.idPhoto) return null;
  return { phones, idType: d.idType, idNumber, idPhoto: d.idPhoto };
}

export type DraftErrors = { phones: (string | undefined)[]; idNumber?: string; any: boolean };

export function draftErrors(d: ContactDraft): DraftErrors {
  const phones = d.phones.map(phoneError);
  const idNumber = idNumberError(d.idType, d.idNumber);
  return { phones, idNumber, any: phones.some(Boolean) || !!idNumber };
}

/** Gabungkan draf ke kontak tersimpan: nomor digabung, identitas dari draf bila diisi. */
export function mergeContact(
  saved: ContactInfo,
  draft: Omit<ContactInfo, 'updatedAt'> | null,
): Omit<ContactInfo, 'updatedAt'> {
  if (!draft) return saved;
  return {
    phones: [...new Set([...saved.phones, ...draft.phones])].slice(0, MAX_PHONES),
    idType: draft.idType ?? saved.idType,
    idNumber: draft.idNumber ?? saved.idNumber,
    idPhoto: draft.idPhoto ?? saved.idPhoto,
  };
}
