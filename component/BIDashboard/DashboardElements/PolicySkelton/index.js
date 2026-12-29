import { Skeleton } from "@mui/material";
import { Col, Row } from "react-bootstrap";
import QuoteCardStyle from "@/component/BIDashboard/DashboardElements/QuoteCard/style.module.css";

const PolicySkelton = () => {
  return (
    <Row className="g-4 g-lg-4">
      <Col lg={6} xl={4} key={"1"}>
        <div className={`${QuoteCardStyle.quoteCardCol}`}>
          <div
            className={`d-md-flex gap-2 align-items-start justify-content-between ${QuoteCardStyle.quoteCardTtl}`}
          >
            <Skeleton
              width={300}
              height={30}
              variant="rectangular"
              className="mb-2"
            />
          </div>
          <div className={`${QuoteCardStyle.mblQuoteCardInfo}`}>
            <Skeleton width={180} height={30} variant="text" className="mb-2" />
            <Skeleton width={200} height={30} variant="text" className="mb-2" />
            <hr className="my-3" />
            <Skeleton width={150} height={30} variant="text" className="mb-2" />
            <Skeleton width={100} height={30} variant="text" className="mb-2" />
            <Skeleton width={150} height={30} variant="text" className="mb-2" />
            <Skeleton width={100} height={30} variant="text" className="mb-2" />
            <Skeleton width={150} height={30} variant="text" className="mb-2" />
            <Skeleton width={100} height={30} variant="text" className="mb-2" />
          </div>
        </div>
      </Col>
    </Row>
  );
};

export default PolicySkelton;
