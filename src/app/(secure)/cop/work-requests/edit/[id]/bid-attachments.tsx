'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Upload, Download, Eye, Trash2 } from 'lucide-react';

interface BidAttachmentsProps {
  bidId: string;
}

export function BidAttachments(_props: BidAttachmentsProps) {
  // In a real app, these would be fetched based on the bid ID
  const [requestDetails, setRequestDetails] = useState<{
    name: string;
    size: string;
  } | null>({
    name: 'Work_Request_Details.pdf',
    size: '1.2 MB',
  });

  const [docuSignContract, setDocuSignContract] = useState<{
    name: string;
    size: string;
  } | null>(null);

  const [affiliateInvoices, setAffiliateInvoices] = useState([
    {
      id: 'inv-1',
      name: 'Affiliate_Invoice_Week1.pdf',
      size: '0.9 MB',
      date: '2023-11-08',
    },
  ]);

  const [clientInvoices, setClientInvoices] = useState([
    {
      id: 'inv-2',
      name: 'Client_Invoice_Week1.pdf',
      size: '1.1 MB',
      date: '2023-11-09',
    },
  ]);

  const handleUploadDocuSign = () => {
    // This would open a file picker in a real app
    // Simulating an upload
    setDocuSignContract({
      name: 'Security_Services_Contract.pdf',
      size: '2.3 MB',
    });
  };

  const handleRemoveAttachment = (type: string, id?: string) => {
    if (type === 'requestDetails') {
      setRequestDetails(null);
    } else if (type === 'docuSignContract') {
      setDocuSignContract(null);
    } else if (type === 'affiliateInvoice' && id) {
      setAffiliateInvoices(affiliateInvoices.filter((inv) => inv.id !== id));
    } else if (type === 'clientInvoice' && id) {
      setClientInvoices(clientInvoices.filter((inv) => inv.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Request Details</CardTitle>
        </CardHeader>
        <CardContent>
          {requestDetails ? (
            <div className="flex items-center justify-between rounded-md border p-3">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-blue-500" />
                <div>
                  <p className="font-medium">{requestDetails.name}</p>
                  <p className="text-muted-foreground text-sm">{requestDetails.size}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon">
                  <Eye className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon">
                  <Download className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive"
                  onClick={() => handleRemoveAttachment('requestDetails')}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-md border border-dashed p-6">
              <Upload className="mb-2 h-10 w-10 text-muted-foreground" />
              <p className="mb-2 text-muted-foreground">No request details attached</p>
              <Button size="sm">Upload Document</Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>DocuSign Contract</CardTitle>
        </CardHeader>
        <CardContent>
          {docuSignContract ? (
            <div className="flex items-center justify-between rounded-md border p-3">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-green-500" />
                <div>
                  <p className="font-medium">{docuSignContract.name}</p>
                  <p className="text-muted-foreground text-sm">{docuSignContract.size}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon">
                  <Eye className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon">
                  <Download className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive"
                  onClick={() => handleRemoveAttachment('docuSignContract')}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-md border border-dashed p-6">
              <Upload className="mb-2 h-10 w-10 text-muted-foreground" />
              <p className="mb-2 text-muted-foreground">No contract attached</p>
              <Button size="sm" onClick={handleUploadDocuSign}>
                Attach DocuSign Contract
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Affiliate Invoices</CardTitle>
          <Button size="sm">Add Invoice</Button>
        </CardHeader>
        <CardContent>
          {affiliateInvoices.length > 0 ? (
            <div className="space-y-3">
              {affiliateInvoices.map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between rounded-md border p-3">
                  <div className="flex items-center gap-3">
                    <FileText className="h-8 w-8 text-orange-500" />
                    <div>
                      <p className="font-medium">{invoice.name}</p>
                      <p className="text-muted-foreground text-sm">
                        {invoice.size} • {invoice.date}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleRemoveAttachment('affiliateInvoice', invoice.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-md border border-dashed p-6">
              <FileText className="mb-2 h-10 w-10 text-muted-foreground" />
              <p className="text-muted-foreground">No affiliate invoices attached</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Client Invoices</CardTitle>
          <Button size="sm">Add Invoice</Button>
        </CardHeader>
        <CardContent>
          {clientInvoices.length > 0 ? (
            <div className="space-y-3">
              {clientInvoices.map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between rounded-md border p-3">
                  <div className="flex items-center gap-3">
                    <FileText className="h-8 w-8 text-purple-500" />
                    <div>
                      <p className="font-medium">{invoice.name}</p>
                      <p className="text-muted-foreground text-sm">
                        {invoice.size} • {invoice.date}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleRemoveAttachment('clientInvoice', invoice.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-md border border-dashed p-6">
              <FileText className="mb-2 h-10 w-10 text-muted-foreground" />
              <p className="text-muted-foreground">No client invoices attached</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
