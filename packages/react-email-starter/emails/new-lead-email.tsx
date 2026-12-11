import { Section } from '@react-email/components';
import {
  EmailLayout,
  EmailHeader,
  EmailFooter,
  EmailText,
  EmailButton,
  EmailDetails,
} from './components';

export interface NewLeadEmailProps {
  leadName?: string;
  company?: string;
  service?: string;
  budget?: string;
  form?: string;
  existingCustomer?: boolean;
  leadLink?: string;
}

export const NewLeadEmail = ({
  leadName = 'Website visitor',
  company,
  service = 'Website enquiry',
  budget,
  form = 'Website contact form',
  existingCustomer = false,
  leadLink = 'https://app.nisccloud.com/hq/crm/inbox',
}: NewLeadEmailProps) => {
  return (
    <EmailLayout preview={`New lead: ${leadName} (${service})`}>
      <EmailHeader />
      <Section>
        <EmailText>Hello,</EmailText>
        <EmailText>
          A new enquiry came in from the website and is waiting for a reply in Nisc HQ.
        </EmailText>
        <EmailDetails>
          <EmailText style={{ margin: '8px 0' }}>
            <strong>Name:</strong> {leadName}
            {existingCustomer ? ' (existing nPanel customer)' : ''}
          </EmailText>
          {company && (
            <EmailText style={{ margin: '8px 0' }}>
              <strong>Company:</strong> {company}
            </EmailText>
          )}
          <EmailText style={{ margin: '8px 0' }}>
            <strong>Service:</strong> {service}
          </EmailText>
          {budget && (
            <EmailText style={{ margin: '8px 0' }}>
              <strong>Budget:</strong> {budget}
            </EmailText>
          )}
          <EmailText style={{ margin: '8px 0' }}>
            <strong>Source:</strong> {form}
          </EmailText>
        </EmailDetails>
        <EmailButton href={leadLink}>Open the lead</EmailButton>
        <EmailText>
          The full message and contact details are in nPanel. You get this email because you have
          access to CRM contacts.
        </EmailText>
      </Section>
      <EmailFooter />
    </EmailLayout>
  );
};

NewLeadEmail.PreviewProps = {
  leadName: 'Jane Wanjiru',
  company: 'Example Ltd',
  service: 'Brand & Web Design',
  budget: 'KES 150,000 – 500,000',
  form: 'Website contact form',
  existingCustomer: false,
  leadLink: 'https://app.nisccloud.com/hq/crm/deals/deal_123',
} as NewLeadEmailProps;

export default NewLeadEmail;
