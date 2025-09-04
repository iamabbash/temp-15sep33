<?xml version="1.0" encoding="UTF-8"?>

<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xpath-default-namespace="https://developers.google.com/blockly/xml">

<xsl:template match="xml/block[@type='mood'][field = 1 or field = 2 or field = 3]/statement[@name='lights' or @name='music']">
  <block type="sub-def" x="568" y="644">
    <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
    </mutation>
    <field name="name">mood <xsl:value-of select="../field"/><xsl:text> </xsl:text><xsl:value-of select="@name"/></field>
    <statement name="body">
      <block type="set" id="x">
        <xsl:apply-templates select="block[@type='speed' or @type='speed2']"/>
        <xsl:if test="block/next/block">
          <next>
            <xsl:apply-templates select="block/next/block"/>
          </next>
        </xsl:if>
      </block>
    </statement>
  </block>
</xsl:template>

<xsl:template match="/xml/block[@type='comment']">
</xsl:template>

<xsl:template match="xml">
<xml>
  <block type="global-variable" id="x">
    <field name="name">lights</field>
  </block>
  <block type="global-variable" id="x">
    <field name="name">music_mood</field>
  </block>
  <block type="thread" id="x">
    <field name="name">music thread</field>
    <statement name="loop">
      <block type="switch" id="x">
        <value name="value">
          <block type="get" id="x">
            <field name="name">music_mood</field>
          </block>
        </value>
        <statement name="cases">
          <block type="switch-case" id="x">
            <value name="value">
              <block type="integer" id="x">
                <field name="value">1</field>
              </block>
            </value>
            <statement name="body">
              <block type="sub-call" id="x">
                <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
                </mutation>
                <field name="name">mood 1 music</field>
                <next>
                  <block type="set" id="x">
                    <field name="name">music_mood</field>
                    <value name="value">
                      <block type="integer" id="x">
                        <field name="value">0</field>
                      </block>
                    </value>
                    <next>
                      <block type="TONES:STOP_TONE" id="x">
                        <value name="0">
                          <block type="digital-pin" id="x">
                            <field name="value">25</field>
                          </block>
                        </value>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </statement>
            <next>
              <block type="switch-case" id="x">
                <value name="value">
                  <block type="integer" id="x">
                    <field name="value">2</field>
                  </block>
                </value>
                <statement name="body">
                  <block type="sub-call" id="x">
                    <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
                    </mutation>
                    <field name="name">mood 2 music</field>
                    <next>
                      <block type="set" id="x">
                        <field name="name">music_mood</field>
                        <value name="value">
                          <block type="integer" id="x">
                            <field name="value">0</field>
                          </block>
                        </value>
                        <next>
                          <block type="TONES:STOP_TONE" id="x">
                            <value name="0">
                              <block type="digital-pin" id="x">
                                <field name="value">25</field>
                              </block>
                            </value>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </statement>
                <next>
                  <block type="switch-case" id="x">
                    <value name="value">
                      <block type="integer" id="x">
                        <field name="value">3</field>
                      </block>
                    </value>
                    <statement name="body">
                      <block type="sub-call" id="x">
                        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
                        </mutation>
                        <field name="name">mood 3 music</field>
                        <next>
                          <block type="set" id="x">
                            <field name="name">music_mood</field>
                            <value name="value">
                              <block type="integer" id="x">
                                <field name="value">0</field>
                              </block>
                            </value>
                            <next>
                              <block type="TONES:STOP_TONE" id="x">
                                <value name="0">
                                  <block type="digital-pin" id="x">
                                    <field name="value">25</field>
                                  </block>
                                </value>
                              </block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </statement>
                    <next>
                      <block type="switch-default" id="x">
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </statement>
      </block>
    </statement>
  </block>
  <block type="global-variable" id="x">
    <field name="name">light_mood</field>
  </block>
  <block type="main" id="x">
    <statement name="setup">
      <block type="set" id="x">
        <field name="name">lights</field>
        <value name="value">
          <block type="RGBLED:NEW_LIGHT_STRAND" id="x">
            <value name="0">
              <block type="digital-pin" id="x">
                <field name="value">13</field>
              </block>
            </value>
            <value name="1">
              <block type="integer" id="x">
                <field name="value">6</field>
              </block>
            </value>
          </block>
        </value>
        <next>
          <block type="set" id="x">
            <field name="name">mood</field>
            <value name="value">
              <block type="integer" id="x">
                <field name="value">0</field>
              </block>
            </value>
          </block>
        </next>
      </block>
    </statement>
    <statement name="loop">
      <block type="set" id="x">
        <field name="name">ir</field>
        <value name="value">
          <block type="IR_REMOTE:READ_REMOTE" id="x">
            <value name="0">
              <block type="digital-pin" id="x">
                <field name="value">35</field>
              </block>
            </value>
          </block>
        </value>
        <next>
          <block type="switch" id="x">
            <value name="value">
              <block type="get" id="x">
                <field name="name">ir</field>
              </block>
            </value>
            <statement name="cases">
              <block type="switch-case" id="x">
                <value name="value">
                  <block type="IR_REMOTE:IR_COMMAND" id="x">
                    <field name="value">8</field>
                  </block>
                </value>
                <statement name="body">
                  <block type="set" id="x">
                    <field name="name">light_mood</field>
                    <value name="value">
                      <block type="integer" id="x">
                        <field name="value">1</field>
                      </block>
                    </value>
                    <next>
                      <block type="set" id="x">
                        <field name="name">music_mood</field>
                        <value name="value">
                          <block type="integer" id="x">
                            <field name="value">1</field>
                          </block>
                        </value>
                      </block>
                    </next>
                  </block>
                </statement>
                <next>
                  <block type="switch-case" id="x">
                    <value name="value">
                      <block type="IR_REMOTE:IR_COMMAND" id="x">
                        <field name="value">9</field>
                      </block>
                    </value>
                    <statement name="body">
                      <block type="set" id="x">
                        <field name="name">light_mood</field>
                        <value name="value">
                          <block type="integer" id="x">
                            <field name="value">2</field>
                          </block>
                        </value>
                        <next>
                          <block type="set" id="x">
                            <field name="name">music_mood</field>
                            <value name="value">
                              <block type="integer" id="x">
                                <field name="value">2</field>
                              </block>
                            </value>
                          </block>
                        </next>
                      </block>
                    </statement>
                    <next>
                      <block type="switch-case" id="x">
                        <value name="value">
                          <block type="IR_REMOTE:IR_COMMAND" id="x">
                            <field name="value">10</field>
                          </block>
                        </value>
                        <statement name="body">
                          <block type="set" id="x">
                            <field name="name">light_mood</field>
                            <value name="value">
                              <block type="integer" id="x">
                                <field name="value">3</field>
                              </block>
                            </value>
                            <next>
                              <block type="set" id="x">
                                <field name="name">music_mood</field>
                                <value name="value">
                                  <block type="integer" id="x">
                                    <field name="value">3</field>
                                  </block>
                                </value>
                              </block>
                            </next>
                          </block>
                        </statement>
                        <next>
                          <block type="switch-case" id="x">
                            <value name="value">
                              <block type="IR_REMOTE:IR_COMMAND" id="x">
                                <field name="value">4</field>
                              </block>
                            </value>
                            <statement name="body">
                              <block type="set" id="x">
                                <field name="name">light_mood</field>
                                <value name="value">
                                  <block type="integer" id="x">
                                    <field name="value">0</field>
                                  </block>
                                </value>
                                <next>
                                  <block type="set" id="x">
                                    <field name="name">music_mood</field>
                                    <value name="value">
                                      <block type="integer" id="x">
                                        <field name="value">0</field>
                                      </block>
                                    </value>
                                  </block>
                                </next>
                              </block>
                            </statement>
                            <next>
                              <block type="switch-default" id="x">
                              </block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </statement>
          </block>
        </next>
      </block>
    </statement>
  </block>

  <block type="thread" id="x">
    <field name="name">lights thread</field>
    <statement name="loop">
      <block type="RGBLED:SET_MULTIPLE_LIGHTS" id="x">
        <value name="0">
          <block type="get" id="x">
            <field name="name">lights</field>
          </block>
        </value>
        <value name="1">
          <block type="RGBLED:COLOR" id="x">
            <value name="0">
              <block type="integer" id="x">
                <field name="value">0></field>
              </block>
            </value>
            <value name="1">
              <block type="integer" id="x">
                <field name="value">0</field>
              </block>
            </value>
            <value name="2">
              <block type="integer" id="x">
                <field name="value">0</field>
              </block>
            </value>
          </block>
        </value>
        <value name="2">
          <block type="integer" id="x">
            <field name="value">0</field>
          </block>
        </value>
        <value name="3">
          <block type="integer" id="x">
            <field name="value">6</field>
          </block>
        </value>
        <next>
      <block type="switch" id="x">
        <value name="value">
          <block type="get" id="x">
            <field name="name">light_mood</field>
          </block>
        </value>
        <statement name="cases">
          <block type="switch-case" id="x">
            <value name="value">
              <block type="integer" id="x">
                <field name="value">1</field>
              </block>
            </value>
            <statement name="body">
              <block type="sub-call" id="x">
                <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
                </mutation>
                <field name="name">mood 1 lights</field>
              </block>
            </statement>
            <next>
              <block type="switch-case" id="x">
                <value name="value">
                  <block type="integer" id="x">
                    <field name="value">2</field>
                  </block>
                </value>
                <statement name="body">
                  <block type="sub-call" id="x">
                    <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
                    </mutation>
                    <field name="name">mood 2 lights</field>
                  </block>
                </statement>
                <next>
                  <block type="switch-case" id="x">
                    <value name="value">
                      <block type="integer" id="x">
                        <field name="value">3</field>
                      </block>
                    </value>
                    <statement name="body">
                      <block type="sub-call" id="x">
                        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
                        </mutation>
                        <field name="name">mood 3 lights</field>
                      </block>
                    </statement>
                    <next>
                      <block type="switch-default" id="x">
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </statement>
      </block>

      </next>
      </block>

    </statement>
  </block>
  <xsl:apply-templates select="*"/>
</xml>
</xsl:template>

<xsl:template match="next">
  <next>
    <xsl:apply-templates select="*"/>
  </next>
</xsl:template>

<!--

<xsl:template match="statement">
  Statement Start
  <xsl:apply-templates select="*"/>
  Statement End
</xsl:template>

<xsl:template match="block[@type='mood']">
  Mood Start
  <xsl:value-of select="field[@name='index']"/>
  <xsl:apply-templates select="statement"/>
  Mood End
</xsl:template>
-->

<xsl:template match="block[@type='speed' or @type='speed2']">
    <field name="name">speed</field>
    <value name="value">
      <block type="integer" id="x">
        <field name="value">
        <xsl:if test="field[@name='speed'] = 'fast'">
          300
        </xsl:if>
        <xsl:if test="field[@name='speed'] = 'medium'">
          500
        </xsl:if>
        <xsl:if test="field[@name='speed'] = 'slow'">
          750
        </xsl:if>
        </field>
      </block>
    </value>
</xsl:template>

<xsl:template match="field[@name='index']">
</xsl:template>

<xsl:template match="field[@name='mood']">
</xsl:template>


<xsl:template match="block[@type='color']">
  <block type="if">
    <value name="condition">
      <block type="equality">
        <field name="op">0</field>
        <value name="first">
          <block type="get">
            <field name="name">light_mood</field>
          </block>
        </value>
        <value name="second">
          <block type="integer">
            <field name="value"><xsl:value-of select="ancestor::block[@type='mood'][field = 1 or field = 2 or field = 3]/field"/></field>
          </block>
        </value>
      </block>
    </value>
    <statement name="then">
      <block type="RGBLED:SET_MULTIPLE_LIGHTS" id="x">
        <value name="0">
          <block type="get" id="x">
            <field name="name">lights</field>
          </block>
        </value>
        <value name="1">
          <block type="RGBLED:COLOR" id="x">
            <value name="0">
              <block type="integer" id="x">
                <field name="value"><xsl:value-of select="field[@name='red']"/></field>
              </block>
            </value>
            <value name="1">
              <block type="integer" id="x">
                <field name="value"><xsl:value-of select="field[@name='green']"/></field>
              </block>
            </value>
            <value name="2">
              <block type="integer" id="x">
                <field name="value"><xsl:value-of select="field[@name='blue']"/></field>
              </block>
            </value>
          </block>
        </value>
        <value name="2">
          <block type="integer" id="x">
            <field name="value">0</field>
          </block>
        </value>
        <value name="3">
          <block type="integer" id="x">
            <field name="value">6</field>
          </block>
        </value>
        <next>
          <block type="BUILTIN:DELAY" id="x">
            <value name="0">
              <block type="get" id="x">
                <field name="name">speed</field>
              </block>
            </value>
          </block>
        </next>
      </block>
    </statement>
    <xsl:apply-templates select="next"/>
  </block>
</xsl:template>

<xsl:template match="block[@type='note']">
  <block type="if" id="x">
    <value name="condition">
      <block type="equality" id="x">
        <field name="op">0</field>
        <value name="first">
          <block type="get" id="x">
            <field name="name">music_mood</field>
          </block>
        </value>
        <value name="second">
          <block type="integer" id="x">
            <field name="value"><xsl:value-of select="ancestor::block[@type='mood'][field = 1 or field = 2 or field = 3]/field"/></field>
          </block>
        </value>
      </block>
    </value>
    <statement name="then">
      <block type="TONES:PLAY_TONE" id="x">
        <value name="0">
          <block type="digital-pin" id="x">
            <field name="value">25</field>
          </block>
        </value>
        <value name="1">
          <block type="integer" id="x">
            <field name="value"><xsl:value-of select="field[@name='note']"/></field>
          </block>
        </value>
        <next>
          <block type="BUILTIN:DELAY" id="x">
            <value name="0">
              <block type="get" id="x">
                <field name="name">speed</field>
              </block>
            </value>
          </block>
        </next>
      </block>
    </statement>
    <xsl:apply-templates select="next"/>
  </block>
</xsl:template>

</xsl:stylesheet>
