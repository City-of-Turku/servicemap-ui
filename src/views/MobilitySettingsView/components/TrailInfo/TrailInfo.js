import { Typography } from '@mui/material';
import React from 'react';
import PropTypes from 'prop-types';
import { useIntl } from 'react-intl';
import styled from '@emotion/styled';
import { useLocaleTextWithLang } from '../../../../utils/useLocaleText';
import { formatTrailLength, getTrailInfo } from '../../../../components/MobilityPlatform/TrailsComponent/trailUtils';

const TrailInfo = ({ item }) => {
  const intl = useIntl();
  const getLocaleTextWithLang = useLocaleTextWithLang();
  const info = getTrailInfo(item, getLocaleTextWithLang);

  const renderLength = () => {
    if (item.extra?.length_km == null) return null;
    const formatLength = formatTrailLength(item.extra.length_km);

    return (
      <Typography
        component="p"
        variant="body2"
      >
        {intl.formatMessage(
          { id: 'mobilityPlatform.menu.markedTrails.length' },
          { value: formatLength },
        )}
      </Typography>
    );
  };

  return (
    <div>
      <StyledParagraph>
        {renderLength()}
        {info.text ? (
          <StyledInfo component="p" variant="body2" lang={info.lang ?? undefined}>
            {info.text}
          </StyledInfo>
        ) : null}
      </StyledParagraph>
    </div>
  );
};

const StyledParagraph = styled.div(({ theme }) => ({
  textAlign: 'left',
  padding: theme.spacing(1.5),
  width: '85%',
  marginLeft: theme.spacing(3),
}));

const StyledInfo = styled(Typography)(({ theme }) => ({
  marginTop: theme.spacing(1),
}));

TrailInfo.propTypes = {
  item: PropTypes.shape({
    extra: PropTypes.shape({
      length_km: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      info_fi: PropTypes.string,
      info_en: PropTypes.string,
      info_se: PropTypes.string,
    }),
  }),
};

TrailInfo.defaultProps = {
  item: {},
};

export default TrailInfo;
