import { expect, test, vi } from 'vitest';

import { ShareClaimDocumentUseCase } from '@/purchases/application/use-cases/share-claim-document.use-case';

import { createAttachment } from '../../../shared/infrastructure/sqlite/test-entities';
import { createTestPurchase } from '../../test-purchases';
import { createPurchaseDependencies } from './test-purchase-dependencies';

test('comparte el documento con la foto del recibo, si la hay', async () => {
  const dependencies = await createPurchaseDependencies('2026-02-01');
  const fileSharer = { sharePdf: vi.fn(async () => undefined), shareJson: vi.fn() };
  const useCase = new ShareClaimDocumentUseCase({ ...dependencies, fileSharer });
  const purchase = createTestPurchase({ number: 1 });
  const input = {
    productId: purchase.product.id,
    fileName: 'garantia.pdf',
    render: (receiptDataUrl?: string) => receiptDataUrl ?? 'sin recibo',
  };
  await dependencies.repository.save(purchase);

  await useCase.execute(input);
  expect(fileSharer.sharePdf).toHaveBeenLastCalledWith('garantia.pdf', 'sin recibo');

  await dependencies.attachmentRepository.save(
    createAttachment({ ownerId: purchase.product.id, fileUri: 'stored/recibo.jpg' }),
  );
  await useCase.execute(input);
  expect(fileSharer.sharePdf).toHaveBeenLastCalledWith(
    'garantia.pdf',
    'data:image/jpeg;base64,stored/recibo.jpg',
  );
});
