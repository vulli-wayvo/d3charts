'use client';

import { getStatusConfig, type UserRole } from '../../client/status';
import {
  getAvailableTransitions,
  isValidTransition,
} from '@/app/(secure)/cop/work-requests/features/types/transitions';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { StatusBadge } from '../../client/status-badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { format, parseISO } from 'date-fns';
import { CalendarDays, CalendarIcon, Clock, FileIcon, List, Paperclip, Upload, UserIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BidAttachments } from './bid-attachments';
import { useDemoUserContext } from './demo-context';
import type { COPWorkRequests, WorkRequestStatus } from '@/lib/common/ds/types/cop/COPWorkRequests';
import type { DBRow } from '@/lib/core/common/ds/types/filter';
import UserAvatar from '@/components/core/common/user-avatar';
import { useDBRows } from '@/components/core/hooks/useStoreHooks';
import { useCOPWorkRequestShiftsStore } from '../../hooks/use-store';
import { LongTermSchedule } from '../../create/[id]/long-term-schedule';
import { emptyFunction } from '@/lib/core/common/isEmpty';
import { ShortTermSchedule } from '../../create/[id]/short-term-schedule';
import { assertExists } from '@/components/core/utils/assert';
import { getDaysArray } from '../../create/[id]/schedule-step';
import type { ShiftDate } from '../../create/[id]/edit-shift';

interface WorkRequestDetailContentProps {
  workRequest: DBRow<COPWorkRequests>;
  onStatusChange: (status: WorkRequestStatus) => void;
}

interface HeaderProps {
  id: string;
  status: WorkRequestStatus;
  createdAt: string;
  currentOwner: number;
  userRole: UserRole;
  userPermissions: {
    isWorkCoordinator: boolean;
  };
  onStatusChange: (status: WorkRequestStatus) => void;
  onSubmitBid: () => void;
  onAcceptBid: () => void;
  onRejectBid: () => void;
  hasAgreement: boolean;
  onAgreementAdded: () => void;
  onMoveToActive: () => void;
  onAssignToAffiliate: () => void;
  onSubmitBidforReview: () => void;
}

function formatDate(dateString: string): string {
  return format(new Date(dateString), 'MMM d, yyyy');
}

function RequestHeader({
  id,
  status,
  createdAt,
  currentOwner,
  userRole,
  userPermissions,
  onStatusChange,
  onSubmitBid,
  onAcceptBid,
  onRejectBid,
  hasAgreement,
  onAgreementAdded,
  onMoveToActive,
  onSubmitBidforReview,
}: HeaderProps) {
  const statusConfig = getStatusConfig(status);

  const handleAssignToAffiliate = () => {
    onStatusChange('assigned_to_affiliate');
  };

  return (
    <div className="rounded-lg bg-accent p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="font-bold text-2xl">Work Request {id}</h1>
            <StatusBadge status={status} />
          </div>
          <p className="text-muted-foreground text-sm">{statusConfig.description}</p>
          <div className="mt-2 flex items-center gap-4">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Created {formatDate(createdAt)}</span>
            </div>
            <div className="flex items-center gap-2">
              <UserIcon className="h-4 w-4 text-muted-foreground" />
              <div className="flex items-center gap-2">
                <UserAvatar userId={currentOwner} />
              </div>
            </div>
          </div>
        </div>
        <ActionPanel
          status={status}
          userRole={userRole}
          userPermissions={userPermissions}
          onStatusChange={onStatusChange}
          onSubmitBid={onSubmitBid}
          onAcceptBid={onAcceptBid}
          onRejectBid={onRejectBid}
          hasAgreement={hasAgreement}
          onAgreementAdded={onAgreementAdded}
          onMoveToActive={onMoveToActive}
          onAssignToAffiliate={handleAssignToAffiliate}
          onSubmitBidforReview={onSubmitBidforReview}
        />
      </div>
    </div>
  );
}

interface ActionPanelProps {
  status: WorkRequestStatus;
  userRole: UserRole;
  userPermissions: {
    isWorkCoordinator: boolean;
  };
  onStatusChange: (status: WorkRequestStatus) => void;
  onSubmitBid: () => void;
  onAcceptBid: () => void;
  onRejectBid: () => void;
  hasAgreement: boolean;
  onAgreementAdded: () => void;
  onMoveToActive: () => void;
  onAssignToAffiliate: () => void;
  onSubmitBidforReview: () => void;
}

function ActionPanel({
  status,
  userRole,
  onStatusChange,
  onSubmitBid,
  onAcceptBid,
  onRejectBid,
  onAgreementAdded,
  onMoveToActive,
}: ActionPanelProps) {
  const isCoordinator = userRole === 'WORK_COORDINATOR';
  const isSuperCoordinator = userRole === 'SENIOR_WORK_COORDINATOR';
  const isAffiliateCoordinator = userRole === 'AFFILIATE_COORDINATOR';
  const availableTransitions = getAvailableTransitions(status, userRole as UserRole);

  const handleCoordinatorReject = () => {
    onStatusChange('pending_rejection');
  };

  const _handleAffiliateReject = () => {
    onStatusChange('rejected');
  };

  const handleAssignToAffiliate = () => {
    onStatusChange('assigned_to_affiliate_pending_approval');
  };

  const _handleSubmitBidforReview = () => {
    onStatusChange('bids_received');
  };

  const _handleAcceptBidfromAffiliate = () => {
    onStatusChange('bids_received');
  };

  const _handleAgreementAdded = () => {
    onStatusChange('agreement_added');
  };

  return (
    <div className="flex gap-2">
      {/* Client Actions - Bids Received */}
      {userRole === 'CLIENT' && status === 'bids_received' && (
        <>
          <Button variant="default" onClick={onAcceptBid}>
            Accept Bid
          </Button>
          <Button variant="destructive" onClick={onRejectBid}>
            Reject Bid
          </Button>
        </>
      )}

      {/* Client Actions - Bidding */}
      {userRole === 'CLIENT' && status === 'bidding' && (
        <Button variant="destructive" onClick={() => onStatusChange('cancelled')}>
          Cancel Request
        </Button>
      )}

      {/* Metro One Coordinator Actions */}
      {isCoordinator && status === 'bidding' && (
        <>
          <Button variant="outline" onClick={onSubmitBid}>
            Submit Bid
          </Button>
          <Button variant="outline" onClick={handleAssignToAffiliate}>
            Assign to Affiliate
          </Button>
          <Button variant="destructive" onClick={handleCoordinatorReject}>
            Reject Work Request
          </Button>
        </>
      )}

      {/* Senior Work Coordinator Actions - Pending Rejection */}
      {isSuperCoordinator && status === 'pending_rejection' && (
        <>
          <Button variant="default" onClick={() => onStatusChange('rejected')}>
            Approve Rejection
          </Button>
          <Button variant="destructive" onClick={() => onStatusChange('bidding')}>
            Reject Rejection
          </Button>
        </>
      )}

      {/* Senior Work Coordinator Actions - Pending Affiliate Assignment */}
      {isSuperCoordinator && status === 'assigned_to_affiliate_pending_approval' && (
        <>
          <Button variant="default" onClick={() => onStatusChange('assigned_to_affiliate')}>
            Approve Assignment
          </Button>
          <Button variant="destructive" onClick={() => onStatusChange('rejected')}>
            Reject Assignment
          </Button>
        </>
      )}

      {/* Senior Work Coordinator Actions - Agreement Added */}
      {(isSuperCoordinator || isAffiliateCoordinator) && status === 'agreement_added' && (
        <Button variant="default" onClick={onMoveToActive}>
          Cost Center Created
        </Button>
      )}

      {/* Metro One Actions - Contract */}
      {isCoordinator && status === 'pending_contract' && (
        <div className="flex items-center gap-2">
          <Input type="file" id="agreement" accept=".pdf,.doc,.docx" onChange={onAgreementAdded} className="hidden" />
          <Label
            htmlFor="agreement"
            className="cursor-pointer rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
          >
            Add Agreement
          </Label>
        </div>
      )}

      {/* Affiliate Coordinator Actions - Contract */}
      {isAffiliateCoordinator && status === 'pending_contract' && (
        <div className="flex items-center gap-2">
          <Input type="file" id="agreement" accept=".pdf,.doc,.docx" onChange={onAgreementAdded} className="hidden" />
          <Label
            htmlFor="agreement"
            className="cursor-pointer rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
          >
            Add Agreement
          </Label>
        </div>
      )}

      {/* Affiliate Actions */}
      {userRole === 'AFFILIATE_COORDINATOR' && status === 'assigned_to_affiliate' && (
        <>
          <Button variant="default" onClick={onSubmitBid}>
            Submit Bid
          </Button>
          <Button variant="destructive" onClick={() => onStatusChange('rejected')}>
            Reject Work Request
          </Button>
        </>
      )}

      {/* Status Transition Buttons */}
      {status !== 'bids_received' &&
        availableTransitions
          .filter((nextStatus) => {
            // Filter out statuses that have dedicated buttons
            if (status === 'bidding') {
              return ![
                'cancelled',
                'bids_received',
                'rejected',
                'pending_rejection',
                'assigned_to_affiliate_pending_approval',
              ].includes(nextStatus);
            }
            if (status === 'pending_rejection') {
              return !['rejected', 'bidding'].includes(nextStatus);
            }
            if (status === 'assigned_to_affiliate_pending_approval') {
              return !['assigned_to_affiliate', 'rejected'].includes(nextStatus);
            }
            if (status === 'assigned_to_affiliate') {
              return !['bids_received', 'rejected'].includes(nextStatus);
            }
            return nextStatus !== 'cancelled';
          })
          .map((nextStatus) => (
            <Button key={nextStatus} variant="outline" onClick={() => onStatusChange(nextStatus)}>
              {getStatusConfig(nextStatus).label}
            </Button>
          ))}

      {/* View Guards Button for Active Status */}
      {status === 'active' && (
        <Button variant="outline">
          <UserIcon className="mr-2 h-4 w-4" />
          View Guards Assigned
        </Button>
      )}

      {isCoordinator && status === 'accept_bid_from_affiliate' && (
        <>
          <Button variant="default" onClick={onSubmitBid}>
            Accept Affiliate Bid
          </Button>
          <Button variant="destructive" onClick={() => onStatusChange('assigned_to_affiliate')}>
            Reject Affiliate Bid
          </Button>
        </>
      )}
    </div>
  );
}

interface ShiftScheduleProps {
  shifts: Array<{
    id: string;
    startTime: string;
    endTime: string;
    guardCount: number;
    guardType: string;
    recurring: boolean;
    daysOfWeek?: number[];
  }>;
  startDate: string;
  endDate: string;
}

function _ShiftSchedule({ shifts, startDate, endDate }: ShiftScheduleProps) {
  const [view, setView] = useState<'calendar' | 'list'>('calendar');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date(startDate));

  // Get shifts for selected date
  const getShiftsForDate = (date: Date) => {
    return shifts.filter((shift) => {
      if (!shift.recurring) {
        return false; // Handle non-recurring shifts
      }
      const dayOfWeek = date.getDay();
      return shift.daysOfWeek?.includes(dayOfWeek);
    });
  };

  // Format time for display
  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    return new Date(0, 0, 0, Number.parseInt(hours), Number.parseInt(minutes)).toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <Card>
      <CardHeader className="space-y-4">
        <div className="flex items-center justify-between">
          <CardTitle>Schedule</CardTitle>
          <ToggleGroup type="single" value={view} onValueChange={(value) => setView(value as 'calendar' | 'list')}>
            <ToggleGroupItem value="calendar" aria-label="Calendar view">
              <CalendarDays className="h-4 w-4" />
            </ToggleGroupItem>
            <ToggleGroupItem value="list" aria-label="List view">
              <List className="h-4 w-4" />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </CardHeader>
      <CardContent>
        {view === 'calendar' ? (
          <div className="space-y-4">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              fromDate={new Date(startDate)}
              toDate={new Date(endDate)}
              className="rounded-md border"
            />
            {selectedDate && (
              <div className="space-y-2">
                <h4 className="font-medium">Shifts on {format(selectedDate, 'MMM d, yyyy')}</h4>
                {getShiftsForDate(selectedDate).map((shift) => (
                  <div key={shift.id} className="rounded-md border p-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">
                          {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                        </p>
                        <p className="text-muted-foreground text-sm">
                          {shift.guardCount} {shift.guardCount === 1 ? 'guard' : 'guards'} required
                        </p>
                      </div>
                      <Badge variant="outline">{shift.guardType}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Guards</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Schedule</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shifts.map((shift) => (
                <TableRow key={shift.id}>
                  <TableCell>
                    {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                  </TableCell>
                  <TableCell>{shift.guardCount}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{shift.guardType}</Badge>
                  </TableCell>
                  <TableCell>
                    {shift.recurring ? (
                      <span className="text-sm">
                        {shift.daysOfWeek
                          ?.map((day) => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][day])
                          .join(', ')}
                      </span>
                    ) : (
                      <span className="text-sm">One-time shift</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

interface DocumentsTabProps {
  documents: {
    request: Array<{
      id: string;
      name: string;
      type: string;
      uploadedBy: string;
      uploadedAt: string;
      url: string;
    }>;
    contract: Array<{
      id: string;
      name: string;
      type: string;
      uploadedBy: string;
      uploadedAt: string;
      url: string;
    }>;
    invoice: Array<{
      id: string;
      name: string;
      type: string;
      uploadedBy: string;
      uploadedAt: string;
      url: string;
    }>;
  };
  onUpload: (category: 'request' | 'contract' | 'invoice', file: File) => void;
}

function _DocumentList({
  documents,
  category,
  onUpload,
}: {
  documents: Array<{
    id: string;
    name: string;
    type: string;
    uploadedBy: string;
    uploadedAt: string;
    url: string;
  }>;
  category: 'request' | 'contract' | 'invoice';
  onUpload: (category: 'request' | 'contract' | 'invoice', file: File) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-lg">Documents</h3>
        <div className="relative">
          <Input
            type="file"
            className="hidden"
            id={`upload-${category}`}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onUpload(category, file);
              }
            }}
          />
          <Label
            htmlFor={`upload-${category}`}
            className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
          >
            <Upload className="h-4 w-4" />
            Upload
          </Label>
        </div>
      </div>
      {documents.length === 0 ? (
        <div className="py-8 text-center text-muted-foreground">No documents uploaded yet</div>
      ) : (
        <div className="space-y-2">
          {documents.map((doc) => (
            <div key={doc.id} className="flex items-center justify-between rounded-md border p-3">
              <div className="flex items-center gap-3">
                <FileIcon className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="font-medium">{doc.name}</p>
                  <p className="text-muted-foreground text-sm">
                    Uploaded by {doc.uploadedBy} on {formatDate(doc.uploadedAt)}
                  </p>
                </div>
              </div>
              <Button variant="outline" size="sm" asChild>
                <a href={doc.url} target="_blank" rel="noopener noreferrer">
                  View
                </a>
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function _DocumentsTab(_props: DocumentsTabProps) {
  return (
    // <Card>
    //   <CardHeader>
    //     <CardTitle>Documents</CardTitle>
    //   </CardHeader>
    //   <CardContent>
    //     <Tabs defaultValue="request" className="space-y-4">
    //       <TabsList>
    //         <TabsTrigger value="request">Request Details</TabsTrigger>
    //         <TabsTrigger value="contract">Contract</TabsTrigger>
    //         <TabsTrigger value="invoice">Invoice</TabsTrigger>
    //       </TabsList>

    //       <TabsContent value="request">
    //         <DocumentList
    //           documents={documents.request}
    //           category="request"
    //           onUpload={onUpload}
    //         />
    //       </TabsContent>

    //       <TabsContent value="contract">
    //         <DocumentList
    //           documents={documents.contract}
    //           category="contract"
    //           onUpload={onUpload}
    //         />
    //       </TabsContent>

    //       <TabsContent value="invoice">
    //         <DocumentList
    //           documents={documents.invoice}
    //           category="invoice"
    //           onUpload={onUpload}
    //         />
    //       </TabsContent>
    //     </Tabs>
    //   </CardContent>
    // </Card>
    <div>
      <BidAttachments bidId={'5'} />
    </div>
  );
}

interface Comment {
  id: string;
  text: string;
  author: {
    id: string;
    name: string;
    avatar?: string;
    role: string;
  };
  createdAt: string;
  attachments?: Array<{
    id: string;
    name: string;
    url: string;
  }>;
  replies?: Comment[];
}

interface CommentsTabProps {
  comments: Comment[];
  users: Array<{
    id: string;
    name: string;
    role: string;
  }>;
  onAddComment: (text: string, attachments: File[], parentId?: string) => void;
}

// Custom implementation of mentions since react-mentions is not available
interface MentionData {
  id: string;
  display: string;
}

interface MentionsInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  className?: string;
  children?: React.ReactNode;
}

function MentionsInput({ value, onChange, placeholder, className, children }: MentionsInputProps) {
  return (
    <div className="relative">
      <textarea value={value} onChange={onChange} placeholder={placeholder} className={className} />
      {children}
    </div>
  );
}

interface MentionProps {
  trigger: string;
  data: MentionData[];
  className?: string;
}

function Mention(_props: MentionProps) {
  return null; // In a real implementation, this would render mention suggestions
}

function CommentCard({
  comment,
  users,
  onAddComment,
  level = 0,
}: {
  comment: Comment;
  users: Array<{ id: string; name: string; role: string }>;
  onAddComment: (text: string, attachments: File[], parentId?: string) => void;
  level?: number;
}) {
  const [isReplying, setIsReplying] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);

  const handleSubmitReply = () => {
    if (replyText.trim()) {
      onAddComment(replyText, attachments, comment.id);
      setReplyText('');
      setAttachments([]);
      setIsReplying(false);
    }
  };

  return (
    <div className={`space-y-4 ${level > 0 ? 'ml-8 border-l pl-4' : ''}`}>
      <div className="flex gap-4">
        <Avatar className="h-8 w-8">
          <AvatarImage src={comment.author.avatar} />
          <AvatarFallback>{comment.author.name[0]}</AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <span className="font-medium">{comment.author.name}</span>
            <span className="text-muted-foreground text-sm">{comment.author.role}</span>
            <span className="text-muted-foreground text-sm">{formatDate(comment.createdAt)}</span>
          </div>
          <p className="text-sm">{comment.text}</p>
          {comment.attachments && comment.attachments.length > 0 && (
            <div className="mt-2 flex gap-2">
              {comment.attachments.map((attachment) => (
                <a
                  key={attachment.id}
                  href={attachment.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-primary text-sm hover:underline"
                >
                  <Paperclip className="h-4 w-4" />
                  {attachment.name}
                </a>
              ))}
            </div>
          )}
          <div className="mt-2 flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setIsReplying(!isReplying)}>
              Reply
            </Button>
          </div>
        </div>
      </div>

      {isReplying && (
        <div className="ml-12 space-y-2">
          <MentionsInput
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Write a reply..."
            className="min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Mention
              trigger="@"
              data={users.map((user) => ({ id: user.id, display: user.name }))}
              className="bg-primary/10 text-primary"
            />
          </MentionsInput>
          <div className="flex items-center gap-2">
            <Input type="file" multiple onChange={(e) => setAttachments(Array.from(e.target.files || []))} />
            <Button onClick={handleSubmitReply}>Reply</Button>
            <Button variant="ghost" onClick={() => setIsReplying(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {comment.replies && comment.replies.length > 0 && (
        <div className="space-y-4">
          {comment.replies.map((reply) => (
            <CommentCard key={reply.id} comment={reply} users={users} onAddComment={onAddComment} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

function _CommentsTab({ comments, users, onAddComment }: CommentsTabProps) {
  const [newComment, setNewComment] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);

  const handleSubmitComment = () => {
    if (newComment.trim()) {
      onAddComment(newComment, attachments);
      setNewComment('');
      setAttachments([]);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Comments</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <MentionsInput
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment..."
            className="min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Mention
              trigger="@"
              data={users.map((user) => ({ id: user.id, display: user.name }))}
              className="bg-primary/10 text-primary"
            />
          </MentionsInput>
          <div className="flex items-center gap-2">
            <Input type="file" multiple onChange={(e) => setAttachments(Array.from(e.target.files || []))} />
            <Button onClick={handleSubmitComment}>Add Comment</Button>
          </div>
        </div>

        <div className="space-y-6">
          {comments.map((comment) => (
            <CommentCard key={comment.id} comment={comment} users={users} onAddComment={onAddComment} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function WorkRequestDetailContent({ workRequest, onStatusChange }: WorkRequestDetailContentProps) {
  const { userRole, userPermissions } = useDemoUserContext();
  const _statusConfig = getStatusConfig(workRequest.status);
  const _availableTransitions = getAvailableTransitions(workRequest.status, userRole as UserRole);
  const _isCoordinator = userRole === 'WORK_COORDINATOR' && userPermissions.isWorkCoordinator;

  const [hasAgreement, setHasAgreement] = useState(false);
  const [_comment, _setComment] = useState('');
  const [_showCommentInput, _setShowCommentInput] = useState(false);

  // Cast userRole to UserRole type if we're confident about the values
  const typedUserRole: UserRole = 'CLIENT'; // Default to client if unknown role
  const shiftStore = useCOPWorkRequestShiftsStore();
  const shifts = useDBRows(shiftStore);
  const handleStatusChange = (newStatus: WorkRequestStatus) => {
    if (isValidTransition(workRequest.status, newStatus, typedUserRole)) {
      onStatusChange(newStatus);
    }
  };
  const workDuration = workRequest.workDuration;
  const startDate = workRequest.startDate;
  const endDate = workRequest.endDate;
  assertExists(workDuration, 'Work duration not found');
  assertExists(startDate, 'Start date not found');
  const days = useMemo(() => getDaysArray({ startDate, endDate, workDuration }), [startDate, endDate, workDuration]);
  const handleAssignToAffiliate = () => {
    onStatusChange('assigned_to_affiliate');
  };

  const handleSubmitBid = () => {
    // In a real implementation, this would open a bid submission dialog
    // For now, we'll just update the status to bids_received
    if (
      workRequest.status === 'bidding' ||
      workRequest.status === 'assigned_to_affiliate' ||
      workRequest.status === 'accept_bid_from_affiliate'
    ) {
      onStatusChange('bids_received');
    }
  };

  const handleAcceptBid = () => {
    // In a real implementation, this would select a specific bid
    // For now, we'll just move to pending_contract
    if (workRequest.status === 'bids_received') {
      onStatusChange('pending_contract');
    }
  };

  const handleRejectBid = () => {
    if (workRequest.status === 'bids_received') {
      onStatusChange('rejected');
    }
  };

  const shouldShowRates = workRequest.status === 'bids_received';

  const handleAgreementAdded = () => {
    setHasAgreement(true);
    onStatusChange('agreement_added');
  };

  const handleMoveToActive = () => {
    if (hasAgreement) {
      handleStatusChange('active');
    }
  };

  const _handleAddComment = async (text: string, attachments: File[], parentId?: string) => {
    // In a real implementation, this would send the comment to the server
    console.log(`Adding comment: ${text}`, { attachments, parentId });
  };

  const _handleDocumentUpload = async (category: 'request' | 'contract' | 'invoice', file: File) => {
    // In a real implementation, this would upload the file to a server
    console.log(`Uploading ${file.name} to ${category} category`);
  };

  const handleSubmitBidForReview = () => {
    // Logic to handle affiliate bid submission
    onStatusChange('bids_received');
  };

  return (
    <div className="container mx-auto space-y-6 p-6">
      <RequestHeader
        id={workRequest.workRequestId}
        status={workRequest.status}
        createdAt={workRequest.creationDate ?? ''}
        currentOwner={workRequest.createdBy ?? 0}
        userRole={typedUserRole}
        userPermissions={userPermissions}
        onStatusChange={handleStatusChange}
        onSubmitBid={handleSubmitBid}
        onAcceptBid={handleAcceptBid}
        onRejectBid={handleRejectBid}
        hasAgreement={hasAgreement}
        onAgreementAdded={handleAgreementAdded}
        onMoveToActive={handleMoveToActive}
        onAssignToAffiliate={handleAssignToAffiliate}
        onSubmitBidforReview={handleSubmitBidForReview}
      />

      {/* Main Content */}
      <Tabs defaultValue="details" className="space-y-4">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
          {/* {workRequest.bids && <TabsTrigger value="bids">Bids</TabsTrigger>} */}
          {/* <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="comments">Comments</TabsTrigger> */}
        </TabsList>

        <TabsContent value="details" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Client Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-500 text-sm">Client Name</p>
                  <p className="font-medium">{workRequest.clientName}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Contact Person</p>
                  <p className="font-medium">
                    {workRequest.clientContactLastName} {workRequest.clientContactFirstName}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Email</p>
                  <p className="font-medium">{workRequest.clientContactEmail}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Phone</p>
                  <p className="font-medium">{workRequest.clientContactPhoneNumber}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Location</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-500 text-sm">Address</p>
                  <p className="font-medium">
                    {workRequest.addressLine1}, {workRequest.city} {workRequest.stateProvince}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Store Number</p>
                  <p className="font-medium">{workRequest.storeNumber}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Work Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-500 text-sm">Work Duration</p>
                  <p className="font-medium">{workRequest.workDuration}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Guard Type</p>
                  <p className="font-medium">{workRequest.guardTypeId}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Start Date</p>
                  <p className="font-medium">
                    {workRequest.startDate && parseISO(workRequest.startDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">End Date</p>
                  <p className="font-medium">
                    {workRequest.endDate && parseISO(workRequest.endDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-500 text-sm">Instructions</p>
                  <p className="font-medium">{workRequest.instructions}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Billing Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {shouldShowRates && (
                  <>
                    <div>
                      <p className="text-gray-500 text-sm">Client Rate</p>
                      <p className="font-medium">${workRequest.clientBillRate}/hr</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm">Affiliate Rate</p>
                      <p className="font-medium">${workRequest.affiliateBillRate}/hr</p>
                    </div>
                  </>
                )}
                {!shouldShowRates && (
                  <div className="col-span-2">
                    <p className="text-muted-foreground text-sm">Rates will be visible once bids are received</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule">
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 font-medium">
              <Clock className="h-5 w-5 text-primary" />
              Schedule
            </h3>
            {shifts.length === 0 ? (
              <Card>
                <CardContent>
                  <p className="text-[var(--muted-foreground)]">No shifts defined.</p>
                </CardContent>
              </Card>
            ) : workDuration === 'Permanent' || workDuration === 'Long-term' ? (
              <LongTermSchedule
                days={days as string[]}
                editShift={emptyFunction}
                deleteShift={emptyFunction}
                prepareNewShift={emptyFunction}
                setCopyFromShift={emptyFunction}
                isEditing={false}
                readOnly={true}
              />
            ) : (
              <ShortTermSchedule
                days={days as ShiftDate[]}
                editShift={emptyFunction}
                deleteShift={emptyFunction}
                prepareNewShift={emptyFunction}
                setCopyFromShift={emptyFunction}
                isEditing={false}
                readOnly={true}
              />
            )}
          </div>
        </TabsContent>

        {/* {workRequest.bids && (
          <TabsContent value="bids">
            <Card>
              <CardHeader>
                <CardTitle>Bids</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {workRequest.status === 'bids_received' &&
                    workRequest.bids.map((bid) => (
                      <div key={bid.id} className="flex items-center justify-between rounded-lg border p-4">
                        <div>
                          <p className="font-medium">{bid.affiliateName}</p>
                          <p className="text-gray-500 text-sm">Amount: ${bid.amount}/hr</p>
                        </div>
                        <Badge variant="outline">{bid.status}</Badge>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )} */}

        {/* <TabsContent value="documents">
          <DocumentsTab documents={workRequest.documents} onUpload={handleDocumentUpload} />
        </TabsContent>

        <TabsContent value="comments">
          <CommentsTab comments={workRequest.comments} users={workRequest.users} onAddComment={handleAddComment} />
        </TabsContent> */}
      </Tabs>
    </div>
  );
}
