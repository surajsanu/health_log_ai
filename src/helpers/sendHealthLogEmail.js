import { resend } from '@/lib/resend';
import HealthLogEmail from '../../emails/HealthLogEmail';

export async function sendHealthLogEmail(
  email,
  name,
){
  try {
    if (!process.env.RESEND_API_KEY) {
      const msg = 'RESEND_API_KEY is not set in environment';
      console.error(msg);
      return { success: false, message: msg };
    }

    // Render the component to a React element by calling it (file is .ts so JSX isn't allowed here).
    const reactElement = VerificationEmail({ name, otp: verifyCode });

     const { data, error }  = await resend.emails.send({
      from:  'HealthLogAI <onboarding@resend.dev>',
      to: email,
      subject: `${name}'s Health Log Summary`,
      react: reactElement,
    });

    // Log the provider response for easier debugging (message id, status, etc.)
    // console.info('Resend send response:', sendResponse);

    if (error) {
      return { success: false, message: `Failed to send health log email: ${error?.message}`};
    } 
    return { success: true, message: `Health Log email sent successfully : ${data}` };
  } catch (error) {
    const emailError = error ;
    console.error('Error sending health log email:', emailError.message || 'Unknown error');
    return { success: false, message: `Failed to send health log email: ${emailError.message || 'Unknown error'}` };
  }
}