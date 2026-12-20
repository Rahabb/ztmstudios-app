import { finishOrder } from '@/lib/order-nav';
import { StepWhen } from '@/screens/new-order';

export default function WhenRoute() {
  return <StepWhen onSend={() => setTimeout(finishOrder, 600)} />;
}
