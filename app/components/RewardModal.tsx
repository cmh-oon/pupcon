'use client';
import { AlertDialog, Button, Paragraph } from '@toss/tds-mobile';
import { adaptive } from '@toss/tds-colors';

interface Props {
  open: boolean;
  rank: number;
  prize: string;
  onClose: () => void;
}

export default function RewardModal({ open, rank, prize, onClose }: Props) {
  return (
    <AlertDialog
      open={open}
      onClose={onClose}
      title={
        <span>
          <span style={{ display: 'block', fontSize: 40, marginBottom: 4 }}>🏆</span>
          {rank}등 축하해요!
        </span>
      }
      description={
        <Paragraph typography="t7">
          <Paragraph.Text color={adaptive.grey700}>
            오늘의 콘테스트 보상으로 <strong>{prize}</strong> 이 지급돼요.
          </Paragraph.Text>
        </Paragraph>
      }
      alertButton={
        <Button color="primary" variant="fill" onClick={onClose}>
          확인
        </Button>
      }
    />
  );
}
