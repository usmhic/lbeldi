import { sellerSummary } from '@lbeldi/shared';
import { useState } from 'react';
import { coopApi } from '@/api';
import { ShopOrder } from '@/parts/shop-order';
import { useStore } from '@/state/store';
import { useMine } from '@/state/use-load';
import { CardList, FormPage, LoadFailed, Loading, Message, Refresh, Segments } from '@/ui';

/** The orders of the cooperative, the ones to prepare first. */
export default function SellOrders() {
  const { t } = useStore();
  const [show, setShow] = useState<'waiting' | 'all'>('waiting');
  const { data, failed, refreshing, refresh, reload } = useMine(coopApi.orders);

  if (!data) return failed ? <LoadFailed onRetry={reload} /> : <Loading />;
  const waiting = show === 'waiting';
  return (
    <FormPage>
      <CardList
        data={waiting ? sellerSummary(data, []).toPrepare : data}
        keyboardShouldPersistTaps="handled"
        refreshControl={<Refresh refreshing={refreshing} onRefresh={refresh} />}
        ListHeaderComponent={
          <Segments
            options={[
              { value: 'waiting', label: t('dashboard.toPrepare') },
              { value: 'all', label: t('common.all') },
            ]}
            value={show}
            onChange={setShow}
          />
        }
        ListEmptyComponent={
          <Message
            icon="orders"
            title={t(waiting ? 'dashboard.nothingToPrepare' : 'dashboard.noOrders')}
          />
        }
        renderItem={(order) => <ShopOrder order={order} onMoved={reload} />}
      />
    </FormPage>
  );
}
