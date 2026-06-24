const { getPrisma } = require('../config/db');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const AppError = require('../utils/AppError');

const getRazorpayClient = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  
  if (!keyId || !keySecret) {
    throw new AppError('Razorpay key credentials are not configured in environment variables.', 500);
  }
  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret
  });
};

class PaymentController {
  async createOrder(req, res, next) {
    try {
      const { courseId } = req.body;
      if (!courseId) {
        throw new AppError('Course ID is required', 400);
      }

      const prisma = getPrisma();
      
      // 1. Fetch course details
      const course = await prisma.course.findUnique({
        where: { id: courseId },
        include: { batches: true }
      });
      if (!course) {
        throw new AppError('Course not found', 404);
      }

      const feeAmount = course.fees || course.price || 0;
      if (feeAmount <= 0) {
        throw new AppError('Course fee is invalid or free courses do not require payment gateway', 400);
      }

      // Find student profile by userId
      let student = await prisma.student.findUnique({
        where: { userId: req.user.id }
      });

      if (!student) {
        // Check if student profile with the same email already exists (unlinked)
        student = await prisma.student.findUnique({
          where: { email: req.user.email }
        });

        if (student) {
          // Link the existing student profile to this user account
          student = await prisma.student.update({
            where: { id: student.id },
            data: { userId: req.user.id }
          });
          console.log(`Linked existing student profile ${student.studentId} to user account ${req.user.id}`);
        } else {
          // Create new student profile if none exists
          const studentCount = await prisma.student.count();
          const studentId = `STU${String(studentCount + 1).padStart(3, '0')}`;
          
          student = await prisma.student.create({
            data: {
              studentId,
              fullName: req.user.name || 'Student',
              email: req.user.email,
              phone: req.user.phone || '0000000000',
              college: 'TBD',
              course: course.name,
              batch: course.batches?.[0]?.batchCode || 'TBD',
              userId: req.user.id,
              status: 'Active'
            }
          });
          console.log(`Created new student profile ${student.studentId} for user ${req.user.id}`);
        }
      }

      // Razorpay expects amount in paise (1 INR = 100 paise)
      const amountInPaise = Math.round(feeAmount * 100);

      // Create Razorpay Order
      const rzp = getRazorpayClient();
      const options = {
        amount: amountInPaise,
        currency: 'INR',
        receipt: `receipt_${student.studentId}_${Date.now()}`
      };

      const order = await rzp.orders.create(options);
      if (!order) {
        throw new AppError('Failed to create order with Razorpay', 500);
      }

      // Save a pending payment in our database
      await prisma.payment.create({
        data: {
          studentId: student.id,
          courseId: courseId,
          amount: feeAmount,
          paymentMethod: 'razorpay',
          razorpayOrderId: order.id,
          status: 'PENDING',
          remarks: `Order created for course: ${course.name}`,
          paymentDate: new Date()
        }
      });

      res.status(200).json({
        success: true,
        order: {
          id: order.id,
          amount: order.amount,
          currency: order.currency
        },
        keyId: process.env.RAZORPAY_KEY_ID,
        student: {
          fullName: student.fullName,
          email: student.email,
          phone: student.phone
        },
        course: {
          id: course.id,
          name: course.name,
          fees: feeAmount
        }
      });
    } catch (error) {
      next(error);
    }
  }

  async verifyPayment(req, res, next) {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature, courseId, admissionData } = req.body;
      
      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !courseId) {
        throw new AppError('Missing required payment parameters', 400);
      }

      const prisma = getPrisma();

      // 1. Verify Razorpay Signature on the backend
      const keySecret = process.env.RAZORPAY_KEY_SECRET;
      if (!keySecret) {
        throw new AppError('Razorpay secret is not configured', 500);
      }

      const generatedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      const isSignatureValid = generatedSignature === razorpay_signature;

      // 2. Fetch the corresponding payment record from our database
      const dbPayment = await prisma.payment.findFirst({
        where: { razorpayOrderId: razorpay_order_id }
      });

      if (!dbPayment) {
        throw new AppError('Payment transaction record not found', 404);
      }

      // If signature is invalid, mark payment as FAILED
      if (!isSignatureValid) {
        await prisma.payment.update({
          where: { id: dbPayment.id },
          data: {
            status: 'FAILED',
            razorpayPaymentId: razorpay_payment_id,
            remarks: 'Payment signature verification failed'
          }
        });
        throw new AppError('Payment verification failed', 400);
      }

      // Retrieve course details
      const course = await prisma.course.findUnique({
        where: { id: courseId },
        include: { batches: true }
      });

      if (!course) {
        throw new AppError('Course not found', 404);
      }

      const batch = course.batches?.[0] || null;

      // Find or Update Student Profile
      let student = await prisma.student.findUnique({
        where: { userId: req.user.id }
      });

      if (!student) {
        // Fallback safety (should have been created in createOrder)
        const studentCount = await prisma.student.count();
        const studentId = `STU${String(studentCount + 1).padStart(3, '0')}`;
        
        student = await prisma.student.create({
          data: {
            studentId,
            fullName: req.user.name || 'Student',
            email: req.user.email,
            phone: req.user.phone || '0000000000',
            college: 'TBD',
            course: course.name,
            batch: batch?.batchCode || 'TBD',
            userId: req.user.id,
            status: 'Active'
          }
        });
      }

      // Update student profile with rich details from AdmissionForm if present
      if (admissionData) {
        const address = admissionData.addressInfo?.fullAddress || student.address || '';
        const city = admissionData.addressInfo?.city || student.city || '';
        const state = admissionData.addressInfo?.state || student.state || '';
        const pincode = admissionData.addressInfo?.pinCode || student.pincode || '';
        const emergencyContactStr = admissionData.emergencyContact ? 
          `${admissionData.emergencyContact.parentName} (${admissionData.emergencyContact.relationship}): ${admissionData.emergencyContact.parentMobile}` : student.emergencyContact || '';
        const college = admissionData.educationInfo?.collegeName || student.college || '';
        const fullName = admissionData.personalInfo?.fullName || student.fullName;
        const phone = admissionData.personalInfo?.mobile || student.phone;

        await prisma.student.update({
          where: { id: student.id },
          data: {
            fullName,
            phone,
            college,
            address,
            city,
            state,
            pincode,
            emergencyContact: emergencyContactStr
          }
        });
      }

      // 3. Process enrollment & student fee creation
      // Check if already enrolled to avoid duplicates
      let enrollment = await prisma.enrollment.findFirst({
        where: {
          studentId: student.id,
          courseId: courseId
        }
      });

      let studentFee;

      if (!enrollment) {
        // Create the enrollment
        enrollment = await prisma.enrollment.create({
          data: {
            studentId: student.id,
            courseId: courseId,
            batchId: batch?.id || null,
            status: 'Active',
            progress: 0.0,
          }
        });

        // Create the student fee invoice record
        studentFee = await prisma.studentFee.create({
          data: {
            studentId: student.id,
            courseId: courseId,
            batchId: batch?.id || null,
            totalFee: dbPayment.amount,
            finalFee: dbPayment.amount,
            paidAmount: dbPayment.amount,
            pendingAmount: 0.0,
            status: 'PAID'
          }
        });

        // Update student's current course and batch if null/empty
        if (!student.course || !student.batch) {
          await prisma.student.update({
            where: { id: student.id },
            data: {
              course: course.name,
              batch: batch?.batchCode || ''
            }
          });
        }
      } else {
        // Find existing studentFee record
        studentFee = await prisma.studentFee.findFirst({
          where: {
            studentId: student.id,
            courseId: courseId
          }
        });
      }

      // 4. Update the Payment record status to SUCCESS and associate it with the invoice
      await prisma.payment.update({
        where: { id: dbPayment.id },
        data: {
          status: 'SUCCESS',
          studentId: student.id, // Ensure accurate reference link
          razorpayPaymentId: razorpay_payment_id,
          transactionId: razorpay_payment_id,
          feeRecordId: studentFee?.id || null,
          remarks: 'Payment signature verified and enrolled successfully'
        }
      });

      res.status(200).json({
        success: true,
        message: 'Payment verified and enrollment processed successfully.',
        data: {
          paymentId: dbPayment.id,
          razorpayPaymentId: razorpay_payment_id,
          enrollment
        }
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new PaymentController();
